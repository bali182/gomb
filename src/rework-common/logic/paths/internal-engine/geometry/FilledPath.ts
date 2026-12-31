import BigNumber from 'bignumber.js'

import { EPSILON, ONE, ZERO } from '../../../../constants/layout'
import type { PointSchema } from '../../../../schemas/geometry'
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
    if (this.outline.length === 0 || !isPointInsideBoundary(this.outline, point)) {
      return false
    }

    return !this.holes.some((hole) => {
      return isPointInsideBoundary(hole, point)
    })
  }
}

const isPointInsideBoundary = (boundary: readonly PathSegment[], point: PointSchema): boolean => {
  if (boundary.length === 0) {
    return false
  }

  const bounds = getBoundaryBounds(boundary)

  if (
    point.x.isLessThan(bounds.minX) ||
    point.x.isGreaterThan(bounds.maxX) ||
    point.y.isLessThan(bounds.minY) ||
    point.y.isGreaterThan(bounds.maxY)
  ) {
    return false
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

  return !winding.isZero()
}

const getBoundaryBounds = (boundary: readonly PathSegment[]): BoundaryBoundsSchema => {
  const firstBounds = boundary[0].getBounds()
  let minX = firstBounds.x
  let minY = firstBounds.y
  let maxX = firstBounds.x.plus(firstBounds.width)
  let maxY = firstBounds.y.plus(firstBounds.height)

  for (const segment of boundary.slice(1)) {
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
