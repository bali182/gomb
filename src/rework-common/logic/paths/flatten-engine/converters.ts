import Flatten from '@flatten-js/core'
import BigNumber from 'bignumber.js'

import { EPSILON, FULL_TURN } from '../../../constants/layout'
import type { PointSchema } from '../../../schemas/geometry'
import type { PathSegmentSchema } from '../../../schemas/pathSegments'
import type { ClosedPathSchema, CutoutPathSchema, PathSchema, SolidPathSchema } from '../../../schemas/paths'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { points } from '../../../utils/points'
import { pathSegments } from '../pathSegments'

const toLibraryPoint = (point: PointSchema): Flatten.Point => {
  return new Flatten.Point(point.x.toNumber(), point.y.toNumber())
}

const fromLibraryPoint = (point: Flatten.Point): PointSchema => {
  return { x: new BigNumber(point.x), y: new BigNumber(point.y) }
}

const toLibrarySegment = (segment: PathSegmentSchema): Flatten.Segment | Flatten.Arc => {
  if (narrowers.is.linePathSegment(segment)) {
    return new Flatten.Segment(toLibraryPoint(segment.start), toLibraryPoint(segment.end))
  }

  return new Flatten.Arc(
    toLibraryPoint(segment.center),
    segment.radius.toNumber(),
    segment.startAngle,
    segment.startAngle + segment.sweepAngle,
    segment.sweepAngle >= 0,
  )
}

/* AI Retardation starts here to fix library issue to satisfy a specific test case */
const arePointsEqual = (first: PointSchema, second: PointSchema): boolean => {
  return first.x.isEqualTo(second.x) && first.y.isEqualTo(second.y)
}

const normalizeFullCircleSegments = (segments: readonly PathSegmentSchema[]): PathSegmentSchema[] | undefined => {
  const first = segments[0]
  if (!isDefined(first) || !narrowers.is.arcPathSegment(first)) {
    return undefined
  }

  let totalSweep = 0
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]
    if (!narrowers.is.arcPathSegment(segment)) {
      return undefined
    }
    if (!arePointsEqual(segment.center, first.center) || !segment.radius.isEqualTo(first.radius)) {
      return undefined
    }

    const next = segments[(index + 1) % segments.length]
    if (!arePointsEqual(segment.end, next.start)) {
      return undefined
    }
    totalSweep += segment.sweepAngle
  }

  const sign = Math.sign(totalSweep)
  if (sign === 0 || Math.abs(Math.abs(totalSweep) - FULL_TURN) > EPSILON.toNumber()) {
    return undefined
  }
  if (
    segments.some((segment) => {
      return !narrowers.is.arcPathSegment(segment) || Math.sign(segment.sweepAngle) !== sign
    })
  ) {
    return undefined
  }

  const sweepAngle = sign * Math.PI
  const start: PointSchema = { x: first.center.x.plus(first.radius), y: first.center.y }
  const firstHalf = pathSegments.arc.fromCenter({
    center: first.center,
    radius: first.radius,
    start,
    sweepAngle,
  })
  const secondHalf = pathSegments.arc.fromCenter({
    center: first.center,
    radius: first.radius,
    start: firstHalf.end,
    sweepAngle,
  })
  return [firstHalf, secondHalf]
}
/* AI Retardation ends */

const addFlattenContour = (polygon: Flatten.Polygon, segments: readonly PathSegmentSchema[], isHole: boolean): void => {
  if (segments.length === 0) {
    return
  }

  const face = polygon.addFace((normalizeFullCircleSegments(segments) ?? segments).map(toLibrarySegment))
  const signedArea = face.signedArea()

  if (Flatten.Utils.EQ_0(signedArea)) {
    polygon.deleteFace(face)
    return
  }

  // Flatten uses negative signed area for counterclockwise faces.
  if (signedArea < 0 === isHole) {
    face.reverse()
  }
}

const toLibraryPolygon = (path: ClosedPathSchema): Flatten.Polygon => {
  const polygon = new Flatten.Polygon()
  addFlattenContour(polygon, path.segments, false)

  if (narrowers.is.cutoutPath(path)) {
    for (const hole of path.holes) {
      addFlattenContour(polygon, hole.segments, true)
    }
  }

  return polygon
}

const fromLibrarySegment = (shape: Flatten.Segment | Flatten.Arc, startPoint: PointSchema): PathSegmentSchema => {
  if (shape instanceof Flatten.Segment) {
    return { type: 'line-path-segment', start: startPoint, end: fromLibraryPoint(shape.end) }
  }

  if (shape.sweep < Math.PI - EPSILON.toNumber()) {
    return pathSegments.arc.fromEndpoints({
      start: startPoint,
      end: fromLibraryPoint(shape.end),
      radius: new BigNumber(shape.r),
      reversed: !shape.counterClockwise,
    })
  }

  return pathSegments.arc.fromCenter({
    center: fromLibraryPoint(shape.center),
    radius: new BigNumber(shape.r),
    start: startPoint,
    sweepAngle: shape.counterClockwise ? shape.sweep : -shape.sweep,
  })
}

const fromFlattenFace = (face: Flatten.Face): PathSegmentSchema[] => {
  const segments: PathSegmentSchema[] = []

  for (const shape of face.shapes) {
    const start = fromLibraryPoint(shape.start)
    segments.push(fromLibrarySegment(shape, start))
  }

  const first = segments[0]
  const last = segments[segments.length - 1]
  if (isDefined(first) && isDefined(last)) {
    last.end = first.start
  }

  return segments
}

const fromLibraryPolygon = (polygon: Flatten.Polygon): ClosedPathSchema[] => {
  return polygon.splitToIslands().flatMap((island): ClosedPathSchema[] => {
    const [outer, ...holes] = [...island.faces]
    if (!isDefined(outer) || Flatten.Utils.EQ_0(outer.signedArea())) {
      return []
    }

    const validHoles = holes.filter((hole) => !Flatten.Utils.EQ_0(hole.signedArea()))
    const segments = fromFlattenFace(outer)
    if (validHoles.length === 0) {
      const solidPath: SolidPathSchema = { type: 'solid-path', segments }
      return [solidPath]
    }

    const cutoutPath: CutoutPathSchema = {
      type: 'cutout-path',
      segments,
      holes: validHoles.map((hole): SolidPathSchema => ({ type: 'solid-path', segments: fromFlattenFace(hole) })),
    }
    return [cutoutPath]
  })
}

const toPathChains = (path: PathSchema): Flatten.Multiline[] => {
  const chains = narrowers.is.cutoutPath(path)
    ? [path.segments, ...path.holes.map((hole) => hole.segments)]
    : [path.segments]

  return chains.flatMap((segments) => {
    if (segments.length === 0) {
      return []
    }

    return [new Flatten.Multiline(segments.map(toLibrarySegment))]
  })
}

const fromPathChain = (chain: Flatten.Multiline): PathSchema => {
  const segments = chain.edges.flatMap((edge) => {
    const shape = edge.shape
    if (!(shape instanceof Flatten.Segment) && !(shape instanceof Flatten.Arc)) {
      return []
    }

    return [fromLibrarySegment(shape, fromLibraryPoint(shape.start))]
  })

  const firstSegment = segments[0]
  const lastSegment = segments[segments.length - 1]
  if (points.equals(firstSegment.start, lastSegment.end)) {
    return { type: 'solid-path', segments }
  }

  return { type: 'open-path', segments }
}

export const converters = {
  toLibraryPoint,
  fromLibraryPoint,
  toLibrarySegment,
  fromLibrarySegment,
  toLibraryPolygon,
  fromLibraryPolygon,
  toPathChains,
  fromPathChain,
}
