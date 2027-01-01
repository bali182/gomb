import type BigNumber from 'bignumber.js'

import type { PointSchema } from '../../schemas/geometry'
import type { PathSegmentSchema } from '../../schemas/pathSegments'
import type { PathSchema, SolidPathSchema } from '../../schemas/paths'
import { narrowers } from '../../utils/narrowers'

const reflectHorizontally = <T extends PathSchema>(path: T, axisX: BigNumber): T => {
  return mapPathSegments(path, (segment) => reflectSegment(segment, axisX)) as T
}

const translate = <T extends PathSchema>(path: T, translation: PointSchema): T => {
  return mapPathSegments(path, (segment) => translateSegment(segment, translation)) as T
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
  reflectHorizontally,
  translate,
}
