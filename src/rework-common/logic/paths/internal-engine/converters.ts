import BigNumber from 'bignumber.js'

import { EPSILON } from '../../../constants/layout'
import type { ArcPathSegmentSchema, LinePathSegmentSchema, PathSegmentSchema } from '../../../schemas/pathSegments'
import type { ClosedPathSchema, CutoutPathSchema, PathSchema } from '../../../schemas/paths'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { points } from '../../../utils/points'
import { ArcSegment } from './geometry/ArcSegment'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'
import type { PathSegment } from './geometry/PathSegment'

const toFilledPath = (path: ClosedPathSchema): FilledPath => {
  const outline = toEngineSegments(path.segments)
  const holes = narrowers.is.cutoutPath(path)
    ? path.holes.map((hole) => {
        return toEngineSegments(hole.segments)
      })
    : []

  return new FilledPath(outline, holes)
}

const fromFilledPath = (path: FilledPath): ClosedPathSchema => {
  const segments = path.outline.map(fromEngineSegment)

  if (path.holes.length === 0) {
    return { type: 'solid-path', segments }
  }

  const cutout: CutoutPathSchema = {
    type: 'cutout-path',
    segments,
    holes: path.holes.map((hole) => {
      return { type: 'solid-path', segments: hole.map(fromEngineSegment) }
    }),
  }

  return cutout
}

const toPathChains = (path: PathSchema): PathSegment[][] => {
  const chains = narrowers.is.cutoutPath(path)
    ? [path.segments, ...path.holes.map((hole) => hole.segments)]
    : [path.segments]

  return chains.flatMap((segments) => {
    const engineSegments = toEngineSegments(segments)
    return engineSegments.length > 0 ? [engineSegments] : []
  })
}

const fromPathChain = (segments: readonly PathSegment[]): PathSchema => {
  const schemaSegments = segments.map(fromEngineSegment)
  const firstSegment = segments[0]
  const lastSegment = segments[segments.length - 1]

  if (points.equals(firstSegment.start, lastSegment.end)) {
    return { type: 'solid-path', segments: schemaSegments }
  }

  return { type: 'open-path', segments: schemaSegments }
}

const toEngineSegments = (segments: readonly PathSegmentSchema[]): PathSegment[] => {
  const engineSegments: PathSegment[] = []

  for (const segment of segments) {
    const engineSegment = toEngineSegment(segment)

    if (isDefined(engineSegment)) {
      engineSegments.push(engineSegment)
    }
  }

  return engineSegments
}

const toEngineSegment = (segment: PathSegmentSchema): PathSegment | undefined => {
  if (narrowers.is.linePathSegment(segment)) {
    if (segment.start.x.isEqualTo(segment.end.x) && segment.start.y.isEqualTo(segment.end.y)) {
      return undefined
    }

    return new LineSegment(segment.start, segment.end)
  }

  if (segment.radius.isZero() || new BigNumber(Math.abs(segment.sweepAngle)).isLessThanOrEqualTo(EPSILON)) {
    return undefined
  }

  return new ArcSegment(segment.center, segment.start, segment.end, segment.sweepAngle < 0)
}

const fromEngineSegment = (segment: PathSegment): PathSegmentSchema => {
  if (segment instanceof LineSegment) {
    const line: LinePathSegmentSchema = {
      type: 'line-path-segment',
      start: segment.start,
      end: segment.end,
    }

    return line
  }

  const arcSegment = segment as ArcSegment
  const arc: ArcPathSegmentSchema = {
    type: 'arc-path-segment',
    start: arcSegment.start,
    end: arcSegment.end,
    radius: arcSegment.getRadius(),
    reversed: arcSegment.clockwise,
    center: arcSegment.center,
    startAngle: arcSegment.getStartAngle(),
    sweepAngle: arcSegment.getSweepAngle(),
  }

  return arc
}

export const converters = {
  toFilledPath,
  toPathChains,
  fromPathChain,
  fromFilledPath,
  toEngineSegments,
  fromEngineSegment,
}
