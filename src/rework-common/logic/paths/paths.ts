import type BigNumber from 'bignumber.js'

import type { PointSchema } from '../../schemas/geometry'
import type { PathSegmentSchema } from '../../schemas/pathSegments'
import type { ClosedPathSchema, OpenPathSchema, PathSchema, SolidPathSchema } from '../../schemas/paths'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { points } from '../../utils/points'
import { booleanEngine } from './booleanEngine'
import { pathSegments } from './pathSegments'

const clipToClosedPaths = (
  path: PathSchema,
  clippingPaths: readonly ClosedPathSchema[],
): (OpenPathSchema | SolidPathSchema)[] => {
  const clippingSegments = clippingPaths.flatMap(getClosedPathSegments)
  const chains = getPathChains(path)

  return chains.flatMap((segments) => {
    const clippedSegments = segments.flatMap((segment) => {
      const progresses = clippingSegments.flatMap((clippingSegment) => {
        return pathSegments.intersections(segment, clippingSegment).map((intersection) => intersection.firstProgress)
      })

      return pathSegments.split(segment, progresses).filter((piece) => {
        const midpoint = pathSegments.midPoint(piece)
        return clippingPaths.some((clippingPath) => {
          return booleanEngine.contains(clippingPath, midpoint)
        })
      })
    })

    return toPathPieces(clippedSegments)
  })
}

const reflectHorizontally = <T extends PathSchema>(path: T, axisX: BigNumber): T => {
  return mapPathSegments(path, (segment) => reflectSegment(segment, axisX)) as T
}

const translate = <T extends PathSchema>(path: T, translation: PointSchema): T => {
  return mapPathSegments(path, (segment) => translateSegment(segment, translation)) as T
}

const getClosedPathSegments = (path: ClosedPathSchema): PathSegmentSchema[] => {
  if (narrowers.is.solidPath(path)) {
    return path.segments
  }
  return [...path.segments, ...path.holes.flatMap((hole) => hole.segments)]
}

const getPathChains = (path: PathSchema): PathSegmentSchema[][] => {
  if (narrowers.is.cutoutPath(path)) {
    return [path.segments, ...path.holes.map((hole) => hole.segments)]
  }
  return [path.segments]
}

const toPathPieces = (segments: readonly PathSegmentSchema[]): (OpenPathSchema | SolidPathSchema)[] => {
  const pieces: (OpenPathSchema | SolidPathSchema)[] = []
  let currentSegments: PathSegmentSchema[] = []

  for (const segment of segments) {
    const previous = currentSegments[currentSegments.length - 1]
    if (isDefined(previous) && !points.equals(previous.end, segment.start)) {
      pieces.push(createPathPiece(currentSegments))
      currentSegments = []
    }
    currentSegments.push(segment)
  }

  if (currentSegments.length > 0) {
    pieces.push(createPathPiece(currentSegments))
  }

  return pieces
}

const createPathPiece = (segments: PathSegmentSchema[]): OpenPathSchema | SolidPathSchema => {
  const firstSegment = segments[0]
  const lastSegment = segments[segments.length - 1]
  if (points.equals(firstSegment.start, lastSegment.end)) {
    return { type: 'solid-path', segments }
  }
  return { type: 'open-path', segments }
}

const mapPathSegments = (
  path: PathSchema,
  transformSegment: (segment: PathSegmentSchema) => PathSegmentSchema,
): PathSchema => {
  switch (path.type) {
    case 'open-path':
      return { type: 'open-path', segments: path.segments.map(transformSegment) }
    case 'solid-path':
      return { type: 'solid-path', segments: path.segments.map(transformSegment) }
    case 'cutout-path':
      return {
        type: 'cutout-path',
        segments: path.segments.map(transformSegment),
        holes: path.holes.map((hole): SolidPathSchema => {
          return { type: 'solid-path', segments: hole.segments.map(transformSegment) }
        }),
      }
  }
}

const reflectSegment = (segment: PathSegmentSchema, axisX: BigNumber): PathSegmentSchema => {
  if (narrowers.is.linePathSegment(segment)) {
    return {
      type: 'line-path-segment',
      start: reflectPoint(segment.start, axisX),
      end: reflectPoint(segment.end, axisX),
    }
  }

  const start = reflectPoint(segment.start, axisX)
  const center = reflectPoint(segment.center, axisX)
  return {
    ...segment,
    start,
    end: reflectPoint(segment.end, axisX),
    center,
    reversed: !segment.reversed,
    sweepAngle: -segment.sweepAngle,
    startAngle: getAngle(center, start),
  }
}

const translateSegment = (segment: PathSegmentSchema, translation: PointSchema): PathSegmentSchema => {
  if (narrowers.is.linePathSegment(segment)) {
    return {
      type: 'line-path-segment',
      start: translatePoint(segment.start, translation),
      end: translatePoint(segment.end, translation),
    }
  }

  return {
    ...segment,
    start: translatePoint(segment.start, translation),
    end: translatePoint(segment.end, translation),
    center: translatePoint(segment.center, translation),
  }
}

const reflectPoint = (point: PointSchema, axisX: BigNumber): PointSchema => {
  return { x: axisX.times(2).minus(point.x), y: point.y }
}

const translatePoint = (point: PointSchema, translation: PointSchema): PointSchema => {
  return { x: point.x.plus(translation.x), y: point.y.plus(translation.y) }
}

const getAngle = (center: PointSchema, point: PointSchema): number => {
  return Math.atan2(point.y.minus(center.y).toNumber(), point.x.minus(center.x).toNumber())
}

export const paths = {
  clipToClosedPaths,
  reflectHorizontally,
  translate,
}
