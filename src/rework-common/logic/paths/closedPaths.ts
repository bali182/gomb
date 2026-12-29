import BigNumber from 'bignumber.js'
import type { PlineIntersect, PlineIntersectVisitContext, PlineSegIntr, Vector2 } from 'cavalier-contours-js'
import {
  plineSegIntr,
  PlineVertex,
  Polyline,
  segArcRadiusAndCenter,
  segMidpoint,
  segSplitAtPoint,
  segTangentVector,
} from 'cavalier-contours-js'

import { AREA_EPSILON, FULL_TURN, POSITION_EPSILON } from '../../constants/layout'
import type { PointSchema } from '../../schemas/geometry'
import type { PathSegmentSchema } from '../../schemas/pathSegments'
import type { ClosedPathSchema, CutoutPathSchema, SolidPathSchema } from '../../schemas/paths'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { pathSegments } from './pathSegments'

type BooleanOperation = 'or' | 'and' | 'not'
type BooleanOperand = 'first' | 'second'

type Contour = {
  polyline: Polyline
  operand: BooleanOperand
  splitPoints: Vector2[][]
}

type ContourEdge = {
  start: PlineVertex
  end: PlineVertex
  contour: Contour
}

type BoundarySides = {
  left: boolean
  right: boolean
}

type OuterLoop = {
  polyline: Polyline
  holes: Polyline[]
}

const union = (paths: readonly ClosedPathSchema[]): ClosedPathSchema[] => {
  if (paths.length === 0) {
    return []
  }
  if (paths.length === 1) {
    return [paths[0]]
  }

  const [first, ...others] = paths
  const result = others.reduce<Polyline[]>(
    (previous, path) => calculateBoolean(previous, toPolylines([path]), 'or'),
    toPolylines([first]),
  )
  return fromPolylines(result)
}

const subtract = (
  subject: readonly ClosedPathSchema[],
  subtrahends: readonly ClosedPathSchema[],
): ClosedPathSchema[] => {
  if (subtrahends.length === 0) {
    return [...subject]
  }

  const result = subtrahends.reduce<Polyline[]>(
    (previous, subtrahend) => calculateBoolean(previous, toPolylines([subtrahend]), 'not'),
    toPolylines(subject),
  )
  return fromPolylines(result)
}

const intersect = (first: readonly ClosedPathSchema[], second: readonly ClosedPathSchema[]): ClosedPathSchema[] => {
  return fromPolylines(calculateBoolean(toPolylines(first), toPolylines(second), 'and'))
}

const isContainedBy = (paths: readonly ClosedPathSchema[], container: readonly ClosedPathSchema[]): boolean => {
  return subtract(paths, container).length === 0
}

const isPointInside = (point: PointSchema, paths: readonly ClosedPathSchema[]): boolean => {
  return paths.some((path) => {
    if (isPointOnBoundary(point, path)) {
      return true
    }
    if (!isPointInsideContour(point, path.segments)) {
      return false
    }
    if (narrowers.is.solidPath(path)) {
      return true
    }
    return path.holes.every((hole) => !isPointInsideContour(point, hole.segments))
  })
}

const isPointOnBoundary = (point: PointSchema, path: ClosedPathSchema): boolean => {
  if (path.segments.some((segment) => pathSegments.containsPoint(segment, point))) {
    return true
  }
  return narrowers.is.cutoutPath(path)
    ? path.holes.some((hole) => hole.segments.some((segment) => pathSegments.containsPoint(segment, point)))
    : false
}

const isPointInsideContour = (point: PointSchema, segments: readonly PathSegmentSchema[]): boolean => {
  return (
    getHorizontalRayIntersections(point, segments).filter((intersection) => intersection.x.isGreaterThan(point.x))
      .length %
      2 ===
    1
  )
}

const getHorizontalRayIntersections = (point: PointSchema, segments: readonly PathSegmentSchema[]): PointSchema[] => {
  const intersections = segments.flatMap((segment) => {
    if (narrowers.is.linePathSegment(segment)) {
      return getLineRayIntersections(point, segment.start, segment.end)
    }
    return getArcRayIntersections(point, segment)
  })

  return intersections.filter((intersection, index) => {
    return !intersections
      .slice(0, index)
      .some((previous) => previous.x.minus(intersection.x).abs().isLessThanOrEqualTo(POSITION_EPSILON))
  })
}

const getLineRayIntersections = (point: PointSchema, start: PointSchema, end: PointSchema): PointSchema[] => {
  const startsAbove = start.y.isGreaterThan(point.y)
  const endsAbove = end.y.isGreaterThan(point.y)

  if (startsAbove === endsAbove) {
    return []
  }

  const progress = point.y.minus(start.y).dividedBy(end.y.minus(start.y))

  return [
    {
      x: start.x.plus(end.x.minus(start.x).times(progress)),
      y: point.y,
    },
  ]
}

const getArcRayIntersections = (point: PointSchema, segment: PathSegmentSchema): PointSchema[] => {
  if (narrowers.is.linePathSegment(segment)) {
    return []
  }

  const verticalDistance = point.y.minus(segment.center.y)
  const horizontalDistanceSquared = segment.radius.pow(2).minus(verticalDistance.pow(2))

  if (horizontalDistanceSquared.isNegative()) {
    return []
  }

  const horizontalDistance = horizontalDistanceSquared.sqrt()
  const candidates: PointSchema[] = [
    { x: segment.center.x.minus(horizontalDistance), y: point.y },
    { x: segment.center.x.plus(horizontalDistance), y: point.y },
  ]

  return candidates.filter((candidate) => pathSegments.containsPoint(segment, candidate))
}

const calculateBoolean = (first: Polyline[], second: Polyline[], operation: BooleanOperation): Polyline[] => {
  if (first.length === 0) {
    return operation === 'or' ? second : []
  }

  if (second.length === 0) {
    return operation === 'and' ? [] : first
  }

  return calculateCompoundBoolean(first, second, operation)
}

const calculateCompoundBoolean = (first: Polyline[], second: Polyline[], operation: BooleanOperation): Polyline[] => {
  const contours = [
    ...first.map((polyline) => createContour(polyline, 'first')),
    ...second.map((polyline) => createContour(polyline, 'second')),
  ]

  collectIntersections(contours)
  const edges = contours.flatMap(splitContour)
  const boundary = selectBoundaryEdges(edges, contours, operation)

  return connectBoundaryEdges(boundary)
}

const createContour = (polyline: Polyline, operand: BooleanOperand): Contour => ({
  polyline,
  operand,
  splitPoints: Array.from({ length: polyline.vertexCount }, (): Vector2[] => []),
})

const collectIntersections = (contours: Contour[]): void => {
  for (let firstIndex = 0; firstIndex < contours.length; firstIndex += 1) {
    const first = contours[firstIndex]
    for (let secondIndex = firstIndex + 1; secondIndex < contours.length; secondIndex += 1) {
      const second = contours[secondIndex]
      first.polyline.visitIntersectsOpt(
        second.polyline,
        (
          intersection: PlineSegIntr,
          firstSegment: PlineIntersectVisitContext,
          secondSegment: PlineIntersectVisitContext,
        ): void => {
          const points = getIntersectionPoints(intersection).filter(
            (point) => isWithinSegment(point, firstSegment) && isWithinSegment(point, secondSegment),
          )
          first.splitPoints[firstSegment.vertexIndex].push(...points)
          second.splitPoints[secondSegment.vertexIndex].push(...points)
        },
        { posEqualEps: POSITION_EPSILON },
      )
    }
  }
}

const isWithinSegment = (point: Vector2, segment: PlineIntersectVisitContext): boolean => {
  if (!segment.v1.bulgeIsZero()) {
    return true
  }
  const direction = segment.v2.pos().sub(segment.v1.pos())
  const projection = point.sub(segment.v1.pos()).dot(direction)
  return projection >= 0 && projection <= direction.lengthSquared()
}

const getIntersectionPoints = (intersection: PlineSegIntr): Vector2[] => {
  switch (intersection.kind) {
    case 'noIntersect':
      return []
    case 'oneIntersect':
    case 'tangentIntersect':
      return [intersection.point]
    case 'twoIntersects':
    case 'overlappingLines':
    case 'overlappingArcs':
      return [intersection.point1, intersection.point2]
  }
}

const splitContour = (contour: Contour): ContourEdge[] => {
  const edges: ContourEdge[] = []

  for (const [startIndex, endIndex] of contour.polyline.iterSegmentIndexes()) {
    const start = contour.polyline.at(startIndex)
    const end = contour.polyline.at(endIndex)
    const points = contour.splitPoints[startIndex].sort(
      (first, second) => first.sub(start.pos()).lengthSquared() - second.sub(start.pos()).lengthSquared(),
    )
    let current = start

    for (const point of points) {
      if (arePositionsEqual(point, current.pos()) || arePositionsEqual(point, end.pos())) {
        continue
      }
      const split = segSplitAtPoint(current, end, point, 0)
      edges.push({ start: split.updatedStart, end: split.splitVertex, contour })
      current = split.splitVertex
    }

    if (!arePositionsEqual(current.pos(), end.pos())) {
      edges.push({ start: current, end, contour })
    }
  }

  return edges
}

const selectBoundaryEdges = (edges: ContourEdge[], contours: Contour[], operation: BooleanOperation): ContourEdge[] => {
  const boundary: ContourEdge[] = []

  for (const edge of edges) {
    const point = segMidpoint(edge.start, edge.end)
    const tangent = segTangentVector(edge.start, edge.end, point)
    const first = getFilledSides(edge, contours, 'first', point, tangent)
    const second = getFilledSides(edge, contours, 'second', point, tangent)
    const left = isResultFilled(first.left, second.left, operation)
    const right = isResultFilled(first.right, second.right, operation)

    if (left === right) {
      continue
    }

    const selected = left ? edge : reverseEdge(edge)
    if (!boundary.some((existing) => areEdgesEqual(existing, selected))) {
      boundary.push(selected)
    }
  }

  return boundary
}

const getFilledSides = (
  edge: ContourEdge,
  contours: Contour[],
  operand: BooleanOperand,
  point: Vector2,
  tangent: Vector2,
): BoundarySides => {
  let leftWinding = 0
  let rightWinding = 0

  for (const contour of contours) {
    if (contour.operand !== operand) {
      continue
    }
    const sharedTangent = getSharedBoundaryTangent(edge, contour, point)
    if (!isDefined(sharedTangent)) {
      const winding = contour.polyline.windingNumber(point)
      leftWinding += winding
      rightWinding += winding
      continue
    }

    const winding = contour.polyline.area() > 0 ? 1 : -1
    const sameDirection = sharedTangent.dot(tangent) > 0
    const interiorIsOnLeft = winding > 0 === sameDirection
    if (interiorIsOnLeft) {
      leftWinding += winding
    } else {
      rightWinding += winding
    }
  }

  return { left: leftWinding !== 0, right: rightWinding !== 0 }
}

const getSharedBoundaryTangent = (edge: ContourEdge, contour: Contour, point: Vector2): Vector2 | undefined => {
  if (edge.contour === contour) {
    return segTangentVector(edge.start, edge.end, point)
  }

  for (const [startIndex, endIndex] of contour.polyline.iterSegmentIndexes()) {
    const start = contour.polyline.at(startIndex)
    const end = contour.polyline.at(endIndex)
    const intersection = plineSegIntr(edge.start, edge.end, start, end, POSITION_EPSILON)
    if (intersection.kind !== 'overlappingLines' && intersection.kind !== 'overlappingArcs') {
      continue
    }

    const forward =
      edge.start.pos().fuzzyEqEps(intersection.point1, POSITION_EPSILON) &&
      edge.end.pos().fuzzyEqEps(intersection.point2, POSITION_EPSILON)
    const backward =
      edge.start.pos().fuzzyEqEps(intersection.point2, POSITION_EPSILON) &&
      edge.end.pos().fuzzyEqEps(intersection.point1, POSITION_EPSILON)
    if (forward || backward) {
      return segTangentVector(start, end, point)
    }
  }

  return undefined
}

const isResultFilled = (first: boolean, second: boolean, operation: BooleanOperation): boolean => {
  switch (operation) {
    case 'or':
      return first || second
    case 'and':
      return first && second
    case 'not':
      return first && !second
  }
}

const reverseEdge = (edge: ContourEdge): ContourEdge => ({
  start: new PlineVertex(edge.end.x, edge.end.y, -edge.start.bulge),
  end: edge.start,
  contour: edge.contour,
})

const areEdgesEqual = (first: ContourEdge, second: ContourEdge): boolean => {
  const intersection = plineSegIntr(first.start, first.end, second.start, second.end, POSITION_EPSILON)
  return (
    (intersection.kind === 'overlappingLines' || intersection.kind === 'overlappingArcs') &&
    first.start.pos().fuzzyEqEps(second.start.pos(), POSITION_EPSILON) &&
    first.end.pos().fuzzyEqEps(second.end.pos(), POSITION_EPSILON) &&
    segMidpoint(first.start, first.end).fuzzyEqEps(segMidpoint(second.start, second.end), POSITION_EPSILON)
  )
}

const connectBoundaryEdges = (edges: ContourEdge[]): Polyline[] => {
  const remaining = new Set(edges)
  const polylines: Polyline[] = []

  for (const first of edges) {
    if (!remaining.has(first)) {
      continue
    }
    const polyline = new Polyline({ isClosed: true })
    let current = first

    for (;;) {
      remaining.delete(current)
      polyline.addVertex(current.start)
      if (
        arePositionsEqual(current.end.pos(), first.start.pos()) ||
        (current.end.pos().fuzzyEqEps(first.start.pos(), POSITION_EPSILON) && !hasExactContinuation(current, remaining))
      ) {
        break
      }
      current = getNextBoundaryEdge(current, remaining)
    }

    if (Math.abs(polyline.area()) >= AREA_EPSILON) {
      polylines.push(polyline)
    }
  }

  return polylines
}

const getNextBoundaryEdge = (current: ContourEdge, remaining: Set<ContourEdge>): ContourEdge => {
  const incoming = segTangentVector(current.start, current.end, current.end.pos())
  const reverseAngle = Math.atan2(-incoming.y, -incoming.x)
  const exactContinuation = hasExactContinuation(current, remaining)
  let next: ContourEdge | undefined
  let smallestTurn = Infinity

  for (const candidate of remaining) {
    const connected = exactContinuation
      ? arePositionsEqual(current.end.pos(), candidate.start.pos())
      : current.end.pos().fuzzyEqEps(candidate.start.pos(), POSITION_EPSILON)
    if (!connected) {
      continue
    }
    const outgoing = segTangentVector(candidate.start, candidate.end, candidate.start.pos())
    const turn = (reverseAngle - Math.atan2(outgoing.y, outgoing.x) + FULL_TURN) % FULL_TURN

    if (turn < smallestTurn || (turn === smallestTurn && candidate.contour === current.contour)) {
      next = candidate
      smallestTurn = turn
    }
  }

  if (!isDefined(next)) {
    throw new Error('Boolean path boundary is not closed')
  }
  return next
}

const hasExactContinuation = (edge: ContourEdge, remaining: Set<ContourEdge>): boolean => {
  for (const candidate of remaining) {
    if (arePositionsEqual(edge.end.pos(), candidate.start.pos())) {
      return true
    }
  }
  return false
}

const arePositionsEqual = (first: Vector2, second: Vector2): boolean => {
  return first.x === second.x && first.y === second.y
}

const toPolylines = (paths: readonly ClosedPathSchema[]): Polyline[] => {
  return paths.flatMap((path) => {
    const outline = toContourPolylines(path.segments, true)
    if (narrowers.is.solidPath(path)) {
      return outline
    }
    return [...outline, ...path.holes.flatMap((hole) => toContourPolylines(hole.segments, false))]
  })
}

const toContourPolylines = (segments: readonly PathSegmentSchema[], material: boolean): Polyline[] => {
  if (segments.length === 0) {
    return []
  }
  const area = getSegmentsArea(segments)
  const orientedSegments = (material && area < 0) || (!material && area > 0) ? reverseSegments(segments) : segments
  const polyline = Polyline.fromVertexes(orientedSegments.map(toPolylineVertex), true)

  return splitSelfIntersectingPolyline(polyline).filter(
    (loop) => loop.vertexCount >= 2 && Math.abs(loop.area()) >= AREA_EPSILON,
  )
}

const getSegmentsArea = (segments: readonly PathSegmentSchema[]): number => {
  return segments.reduce((area, segment) => {
    if (narrowers.is.linePathSegment(segment)) {
      return area + segment.start.x.times(segment.end.y).minus(segment.end.x.times(segment.start.y)).toNumber() / 2
    }
    return (
      area +
      (segment.center.x
        .times(segment.end.y.minus(segment.start.y))
        .minus(segment.center.y.times(segment.end.x.minus(segment.start.x)))
        .toNumber() +
        segment.radius.pow(2).toNumber() * segment.sweepAngle) /
        2
    )
  }, 0)
}

const reverseSegments = (segments: readonly PathSegmentSchema[]): PathSegmentSchema[] => {
  return [...segments].reverse().map((segment): PathSegmentSchema => {
    if (narrowers.is.linePathSegment(segment)) {
      return { type: 'line-path-segment', start: segment.end, end: segment.start }
    }
    return {
      type: 'arc-path-segment',
      start: segment.end,
      end: segment.start,
      radius: segment.radius,
      reversed: !segment.reversed,
      center: segment.center,
      startAngle: segment.startAngle + segment.sweepAngle,
      sweepAngle: -segment.sweepAngle,
    }
  })
}

const toPolylineVertex = (segment: PathSegmentSchema): PlineVertex => {
  return new PlineVertex(
    segment.start.x.toNumber(),
    segment.start.y.toNumber(),
    narrowers.is.arcPathSegment(segment) ? Math.tan(segment.sweepAngle / 4) : 0,
  )
}

const splitSelfIntersectingPolyline = (polyline: Polyline): Polyline[] => {
  if (polyline.vertexCount < 2) {
    return []
  }

  const intersections: PlineIntersect[] = []
  polyline.visitSelfIntersectsOpt(
    (intersection: PlineIntersect): void => {
      intersections.push(intersection)
    },
    { posEqualEps: POSITION_EPSILON },
  )

  if (intersections.length === 0) {
    return [polyline]
  }

  const contour = createContour(polyline, 'first')
  for (const intersection of intersections) {
    const points = intersection.kind === 'basic' ? [intersection.point] : [intersection.point1, intersection.point2]
    contour.splitPoints[intersection.startIndex1].push(...points)
    contour.splitPoints[intersection.startIndex2].push(...points)
  }

  const result: Polyline[] = []
  const walk: ContourEdge[] = []
  for (const edge of splitContour(contour)) {
    walk.push(edge)
    const loopStart = walk.findIndex((previous) => arePositionsEqual(previous.start.pos(), edge.end.pos()))
    if (loopStart >= 0) {
      result.push(
        Polyline.fromVertexes(
          walk.splice(loopStart).map((segment) => segment.start),
          true,
        ),
      )
    }
  }
  return result
}

const fromPolylines = (polylines: Polyline[]): ClosedPathSchema[] => {
  const outerLoops: OuterLoop[] = []
  const holes: Polyline[] = []

  for (const polyline of polylines) {
    const area = polyline.area()
    if (area > 0) {
      outerLoops.push({ polyline, holes: [] })
    } else if (area < 0) {
      holes.push(polyline)
    }
  }

  for (const hole of holes) {
    const containingOuters = outerLoops.filter((outer) => isPolylineInsidePolyline(outer.polyline, hole))
    if (containingOuters.length === 0) {
      throw new Error('Boolean result contains a hole without an outline')
    }
    const containingOuter = containingOuters.reduce((smallest, current) =>
      Math.abs(current.polyline.area()) < Math.abs(smallest.polyline.area()) ? current : smallest,
    )
    containingOuter.holes.push(hole)
  }

  return outerLoops.map(({ polyline, holes: outerHoles }): ClosedPathSchema => {
    const segments = getPolylineSegments(polyline)
    if (outerHoles.length === 0) {
      const result: SolidPathSchema = { type: 'solid-path', segments }
      return result
    }
    const result: CutoutPathSchema = {
      type: 'cutout-path',
      segments,
      holes: outerHoles.map((hole): SolidPathSchema => {
        return { type: 'solid-path', segments: getPolylineSegments(hole) }
      }),
    }
    return result
  })
}

const isPolylineInsidePolyline = (outer: Polyline, inner: Polyline): boolean => {
  for (let index = 0; index < inner.vertexCount; index += 1) {
    if (outer.windingNumber(inner.at(index).pos()) !== 0) {
      return true
    }
  }

  for (const [startIndex, endIndex] of inner.iterSegmentIndexes()) {
    if (outer.windingNumber(segMidpoint(inner.at(startIndex), inner.at(endIndex))) !== 0) {
      return true
    }
  }

  return false
}

const getPolylineSegments = (polyline: Polyline): PathSegmentSchema[] => {
  const firstPoint = toPathPoint(polyline.at(0).pos())
  const segments: PathSegmentSchema[] = []

  for (const [startIndex, endIndex] of polyline.iterSegmentIndexes()) {
    const start = polyline.at(startIndex)
    const end = polyline.at(endIndex)
    const startPoint = toPathPoint(start.pos())
    const endpoint = endIndex === 0 ? firstPoint : toPathPoint(end.pos())

    if (start.bulgeIsZero()) {
      segments.push({ type: 'line-path-segment', start: startPoint, end: endpoint })
      continue
    }

    const [radius, center] = segArcRadiusAndCenter(start, end)
    const centerPoint = toPathPoint(center)
    segments.push({
      type: 'arc-path-segment',
      start: startPoint,
      end: endpoint,
      radius: new BigNumber(radius),
      reversed: start.bulge < 0,
      center: centerPoint,
      startAngle: Math.atan2(start.y - center.y, start.x - center.x),
      sweepAngle: 4 * Math.atan(start.bulge),
    })
  }

  return segments
}

const toPathPoint = (point: Vector2): PointSchema => ({
  x: new BigNumber(point.x),
  y: new BigNumber(point.y),
})

export const closedPaths = {
  union,
  subtract,
  intersect,
  isContainedBy,
  isPointInside,
}
