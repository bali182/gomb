import BigNumber from 'bignumber.js'

import { EPSILON, ONE, ZERO } from '../../../../constants/layout'
import type { PointSchema } from '../../../../schemas/geometry'
import { isDefined } from '../../../../utils/isDefined'
import { LineSegment } from './LineSegment'
import type { PathSegment } from './PathSegment'

type BoundaryBoundsSchema = {
  minX: BigNumber
  minY: BigNumber
  maxX: BigNumber
  maxY: BigNumber
}

export class FilledPath {
  readonly outline: PathSegment[]
  readonly holes: PathSegment[][]

  constructor(outline: PathSegment[], holes: PathSegment[][]) {
    this.outline = outline
    this.holes = holes
  }

  contains(point: PointSchema): boolean {
    return this.containsPoint(point, true)
  }

  containsInterior(point: PointSchema): boolean {
    return this.containsPoint(point, false)
  }

  private containsPoint(point: PointSchema, includeBoundary: boolean): boolean {
    const boundaries = [this.outline, ...this.holes]
    let outlineWinding = ZERO
    let insideHole = false

    for (let index = 0; index < boundaries.length; index += 1) {
      const winding = getBoundaryWinding(boundaries[index], point, includeBoundary)

      if (!isDefined(winding)) {
        return true
      }

      if (index === 0) {
        outlineWinding = winding
        if (!includeBoundary && outlineWinding.isZero()) {
          return false
        }
      } else if (!winding.isZero()) {
        insideHole = true
      }
    }

    return !outlineWinding.isZero() && !insideHole
  }
}

const getBoundaryWinding = (
  boundary: readonly PathSegment[],
  point: PointSchema,
  includeBoundary: boolean,
): BigNumber | undefined => {
  if (boundary.length === 0) {
    return ZERO
  }

  const bounds = getSegmentsBounds(boundary)
  const margin = includeBoundary ? EPSILON : ZERO

  if (
    point.x.isLessThan(bounds.minX.minus(margin)) ||
    point.x.isGreaterThan(bounds.maxX.plus(margin)) ||
    point.y.isLessThan(bounds.minY.minus(margin)) ||
    point.y.isGreaterThan(bounds.maxY.plus(margin))
  ) {
    return ZERO
  }

  const vertices = boundary.flatMap((segment) => {
    return [segment.start, segment.end]
  })
  const slope = getFreeRaySlope(vertices, point)
  const direction: PointSchema = { x: ONE, y: slope }
  const width = bounds.maxX.minus(bounds.minX)
  const height = bounds.maxY.minus(bounds.minY)
  const travel = width.plus(height).plus(ONE)
  const ray = new LineSegment(point, {
    x: point.x.plus(travel),
    y: point.y.plus(slope.times(travel)),
  })
  const directionLength = ONE.plus(slope.pow(2)).sqrt()
  let winding = ZERO

  for (const segment of boundary) {
    if (includeBoundary && segment.containsPoint(point)) {
      return undefined
    }

    for (const intersection of ray.getIntersections(segment)) {
      const tangent = segment.getTangentAt(intersection.secondProgress)
      const cross = direction.x.times(tangent.y).minus(direction.y.times(tangent.x))
      const tangentLength = tangent.x.pow(2).plus(tangent.y.pow(2)).sqrt()

      if (cross.abs().isLessThanOrEqualTo(tangentLength.times(directionLength).times(EPSILON))) {
        continue
      }

      winding = cross.isGreaterThan(ZERO) ? winding.plus(ONE) : winding.minus(ONE)
    }
  }

  return winding
}

const getSegmentsBounds = (segments: readonly PathSegment[]): BoundaryBoundsSchema => {
  const firstBounds = segments[0].getBounds()
  let minX = firstBounds.x
  let minY = firstBounds.y
  let maxX = firstBounds.x.plus(firstBounds.width)
  let maxY = firstBounds.y.plus(firstBounds.height)

  for (const segment of segments.slice(1)) {
    const bounds = segment.getBounds()
    const segmentMaxX = bounds.x.plus(bounds.width)
    const segmentMaxY = bounds.y.plus(bounds.height)
    minX = BigNumber.minimum(minX, bounds.x)
    minY = BigNumber.minimum(minY, bounds.y)
    maxX = BigNumber.maximum(maxX, segmentMaxX)
    maxY = BigNumber.maximum(maxY, segmentMaxY)
  }

  return { minX, minY, maxX, maxY }
}

const getFreeRaySlope = (vertices: readonly PointSchema[], point: PointSchema): BigNumber => {
  for (let candidate = 1; candidate <= vertices.length + 1; candidate += 1) {
    const slope = new BigNumber(candidate)
    const hitsVertex = vertices.some((vertex) => {
      const deltaX = vertex.x.minus(point.x)
      const deltaY = vertex.y.minus(point.y)
      return deltaX.isGreaterThan(ZERO) && deltaX.times(slope).minus(deltaY).isZero()
    })

    if (!hitsVertex) {
      return slope
    }
  }

  return new BigNumber(vertices.length + 2)
}
