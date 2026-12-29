import BigNumber from 'bignumber.js'

import { FULL_TURN, ONE, POSITION_EPSILON, TWO, ZERO } from '../../constants/layout'
import type { PointSchema } from '../../schemas/geometry'
import type {
  ArcPathSegmentSchema,
  LinePathSegmentSchema,
  PathSegmentIntersectionSchema,
  PathSegmentSchema,
} from '../../schemas/pathSegments'
import { narrowers } from '../../utils/narrowers'

const intersections = (first: PathSegmentSchema, second: PathSegmentSchema): PathSegmentIntersectionSchema[] => {
  if (narrowers.is.linePathSegment(first) && narrowers.is.linePathSegment(second)) {
    return getLineLineIntersections(first, second)
  }

  if (narrowers.is.linePathSegment(first) && narrowers.is.arcPathSegment(second)) {
    return getLineArcIntersections(first, second)
  }

  if (narrowers.is.arcPathSegment(first) && narrowers.is.linePathSegment(second)) {
    return getLineArcIntersections(second, first).map((intersection) => ({
      firstProgress: intersection.secondProgress,
      secondProgress: intersection.firstProgress,
      point: intersection.point,
    }))
  }

  if (narrowers.is.arcPathSegment(first) && narrowers.is.arcPathSegment(second)) {
    return getArcArcIntersections(first, second)
  }

  throw new Error('Unsupported path segment intersection')
}

const split = (segment: PathSegmentSchema, progresses: readonly BigNumber[]): PathSegmentSchema[] => {
  const sortedProgresses = getSortedDistinctProgresses(progresses)
  const boundaries = [ZERO, ...sortedProgresses, ONE]
  const pieces: PathSegmentSchema[] = []

  for (let index = 0; index < boundaries.length - 1; index += 1) {
    const startProgress = boundaries[index]
    const endProgress = boundaries[index + 1]

    if (!startProgress.isEqualTo(endProgress)) {
      pieces.push(subSegment(segment, startProgress, endProgress))
    }
  }

  return pieces
}

const subSegment = (
  segment: PathSegmentSchema,
  startProgress: BigNumber,
  endProgress: BigNumber,
): PathSegmentSchema => {
  const start = pointAt(segment, startProgress)
  const end = pointAt(segment, endProgress)

  if (narrowers.is.linePathSegment(segment)) {
    return { type: 'line-path-segment', start, end }
  }

  return {
    ...segment,
    start,
    end,
    startAngle: segment.startAngle + segment.sweepAngle * startProgress.toNumber(),
    sweepAngle: segment.sweepAngle * endProgress.minus(startProgress).toNumber(),
  }
}

const pointAt = (segment: PathSegmentSchema, progress: BigNumber): PointSchema => {
  if (narrowers.is.linePathSegment(segment)) {
    return {
      x: segment.start.x.plus(segment.end.x.minus(segment.start.x).times(progress)),
      y: segment.start.y.plus(segment.end.y.minus(segment.start.y).times(progress)),
    }
  }

  const angle = segment.startAngle + segment.sweepAngle * progress.toNumber()

  return {
    x: segment.center.x.plus(new BigNumber(Math.cos(angle)).times(segment.radius)),
    y: segment.center.y.plus(new BigNumber(Math.sin(angle)).times(segment.radius)),
  }
}

const midPoint = (segment: PathSegmentSchema): PointSchema => {
  return pointAt(segment, new BigNumber(0.5))
}

const tangentAt = (segment: PathSegmentSchema, point: PointSchema): PointSchema => {
  if (narrowers.is.linePathSegment(segment)) {
    return {
      x: segment.end.x.minus(segment.start.x),
      y: segment.end.y.minus(segment.start.y),
    }
  }

  const radiusX = point.x.minus(segment.center.x)
  const radiusY = point.y.minus(segment.center.y)

  return segment.sweepAngle > 0 ? { x: radiusY.negated(), y: radiusX } : { x: radiusY, y: radiusX.negated() }
}

const length = (segment: PathSegmentSchema): BigNumber => {
  if (narrowers.is.linePathSegment(segment)) {
    return getPointDistance(segment.start, segment.end)
  }
  return segment.radius.times(Math.abs(segment.sweepAngle))
}

const containsPoint = (segment: PathSegmentSchema, point: PointSchema): boolean => {
  if (narrowers.is.linePathSegment(segment)) {
    const deltaX = segment.end.x.minus(segment.start.x)
    const deltaY = segment.end.y.minus(segment.start.y)
    const pointDeltaX = point.x.minus(segment.start.x)
    const pointDeltaY = point.y.minus(segment.start.y)

    if (!deltaX.times(pointDeltaY).minus(deltaY.times(pointDeltaX)).isZero()) {
      return false
    }

    return (
      point.x.isGreaterThanOrEqualTo(BigNumber.minimum(segment.start.x, segment.end.x)) &&
      point.x.isLessThanOrEqualTo(BigNumber.maximum(segment.start.x, segment.end.x)) &&
      point.y.isGreaterThanOrEqualTo(BigNumber.minimum(segment.start.y, segment.end.y)) &&
      point.y.isLessThanOrEqualTo(BigNumber.maximum(segment.start.y, segment.end.y))
    )
  }

  const distanceSquared = point.x.minus(segment.center.x).pow(2).plus(point.y.minus(segment.center.y).pow(2))
  const minimumRadius = BigNumber.maximum(segment.radius.minus(POSITION_EPSILON), 0)
  const maximumRadius = segment.radius.plus(POSITION_EPSILON)

  return (
    distanceSquared.isGreaterThanOrEqualTo(minimumRadius.pow(2)) &&
    distanceSquared.isLessThanOrEqualTo(maximumRadius.pow(2)) &&
    isPointOnArc(point, segment)
  )
}

const linesOverlap = (first: LinePathSegmentSchema, second: LinePathSegmentSchema): boolean => {
  const firstDeltaX = first.end.x.minus(first.start.x)
  const firstDeltaY = first.end.y.minus(first.start.y)
  const secondDeltaX = second.end.x.minus(second.start.x)
  const secondDeltaY = second.end.y.minus(second.start.y)

  if (
    (firstDeltaX.isZero() && firstDeltaY.isZero()) ||
    (secondDeltaX.isZero() && secondDeltaY.isZero()) ||
    !firstDeltaX.times(secondDeltaY).minus(firstDeltaY.times(secondDeltaX)).isZero()
  ) {
    return false
  }

  const startDeltaX = second.start.x.minus(first.start.x)
  const startDeltaY = second.start.y.minus(first.start.y)

  if (!firstDeltaX.times(startDeltaY).minus(firstDeltaY.times(startDeltaX)).isZero()) {
    return false
  }

  if (!firstDeltaX.isZero()) {
    return doRangesOverlap(first.start.x, first.end.x, second.start.x, second.end.x)
  }

  return doRangesOverlap(first.start.y, first.end.y, second.start.y, second.end.y)
}

const getLineLineIntersections = (
  first: LinePathSegmentSchema,
  second: LinePathSegmentSchema,
): PathSegmentIntersectionSchema[] => {
  const firstDeltaX = first.end.x.minus(first.start.x)
  const firstDeltaY = first.end.y.minus(first.start.y)
  const secondDeltaX = second.end.x.minus(second.start.x)
  const secondDeltaY = second.end.y.minus(second.start.y)
  const denominator = firstDeltaX.times(secondDeltaY).minus(firstDeltaY.times(secondDeltaX))

  if (denominator.isZero()) {
    return []
  }

  const startDeltaX = second.start.x.minus(first.start.x)
  const startDeltaY = second.start.y.minus(first.start.y)
  const firstProgress = startDeltaX.times(secondDeltaY).minus(startDeltaY.times(secondDeltaX)).dividedBy(denominator)
  const secondProgress = startDeltaX.times(firstDeltaY).minus(startDeltaY.times(firstDeltaX)).dividedBy(denominator)

  if (!isProgressInRange(firstProgress) || !isProgressInRange(secondProgress)) {
    return []
  }

  return [{ firstProgress, secondProgress, point: pointAt(first, firstProgress) }]
}

const getLineArcIntersections = (
  line: LinePathSegmentSchema,
  arc: ArcPathSegmentSchema,
): PathSegmentIntersectionSchema[] => {
  const deltaX = line.end.x.minus(line.start.x)
  const deltaY = line.end.y.minus(line.start.y)
  const fromCenterX = line.start.x.minus(arc.center.x)
  const fromCenterY = line.start.y.minus(arc.center.y)
  const a = deltaX.pow(2).plus(deltaY.pow(2))
  const b = TWO.times(fromCenterX.times(deltaX).plus(fromCenterY.times(deltaY)))
  const c = fromCenterX.pow(2).plus(fromCenterY.pow(2)).minus(arc.radius.pow(2))
  const discriminant = b.pow(2).minus(new BigNumber(4).times(a).times(c))

  if (discriminant.isNegative()) {
    return []
  }

  const discriminantRoot = discriminant.sqrt()
  const firstProgress = b.negated().minus(discriminantRoot).dividedBy(TWO.times(a))
  const secondProgress = b.negated().plus(discriminantRoot).dividedBy(TWO.times(a))

  return getSortedDistinctProgresses([firstProgress, secondProgress]).flatMap((lineProgress) => {
    if (!isProgressInRange(lineProgress)) {
      return []
    }

    const point = pointAt(line, lineProgress)
    const arcProgress = new BigNumber(getArcProgress(arc, getAngle(arc.center, point)))

    if (!isProgressInRange(arcProgress)) {
      return []
    }

    return [{ firstProgress: lineProgress, secondProgress: arcProgress, point }]
  })
}

const getArcArcIntersections = (
  first: ArcPathSegmentSchema,
  second: ArcPathSegmentSchema,
): PathSegmentIntersectionSchema[] => {
  const centerDeltaX = second.center.x.minus(first.center.x)
  const centerDeltaY = second.center.y.minus(first.center.y)
  const centerDistance = centerDeltaX.pow(2).plus(centerDeltaY.pow(2)).sqrt()

  if (centerDistance.isZero() || centerDistance.isGreaterThan(first.radius.plus(second.radius))) {
    return []
  }

  if (centerDistance.isLessThan(first.radius.minus(second.radius).abs())) {
    return []
  }

  const firstDistance = first.radius
    .pow(2)
    .minus(second.radius.pow(2))
    .plus(centerDistance.pow(2))
    .dividedBy(TWO.times(centerDistance))
  const heightSquared = first.radius.pow(2).minus(firstDistance.pow(2))

  if (heightSquared.isNegative()) {
    return []
  }

  const height = heightSquared.sqrt()
  const baseX = first.center.x.plus(centerDeltaX.dividedBy(centerDistance).times(firstDistance))
  const baseY = first.center.y.plus(centerDeltaY.dividedBy(centerDistance).times(firstDistance))
  const offsetX = centerDeltaY.negated().dividedBy(centerDistance).times(height)
  const offsetY = centerDeltaX.dividedBy(centerDistance).times(height)
  const firstPoint: PointSchema = { x: baseX.plus(offsetX), y: baseY.plus(offsetY) }
  const secondPoint: PointSchema = { x: baseX.minus(offsetX), y: baseY.minus(offsetY) }

  return [firstPoint, secondPoint].flatMap((point) => {
    const firstProgress = new BigNumber(getArcProgress(first, getAngle(first.center, point)))
    const secondProgress = new BigNumber(getArcProgress(second, getAngle(second.center, point)))

    if (!isProgressInRange(firstProgress) || !isProgressInRange(secondProgress)) {
      return []
    }

    return [{ firstProgress, secondProgress, point }]
  })
}

const getPointDistance = (first: PointSchema, second: PointSchema): BigNumber => {
  const deltaX = first.x.minus(second.x)
  const deltaY = first.y.minus(second.y)
  return deltaX.times(deltaX).plus(deltaY.times(deltaY)).sqrt()
}

const getAngle = (center: PointSchema, point: PointSchema): number => {
  return Math.atan2(point.y.minus(center.y).toNumber(), point.x.minus(center.x).toNumber())
}

const getArcProgress = (arc: ArcPathSegmentSchema, angle: number): number => {
  if (arc.sweepAngle >= 0) {
    return getPositiveAngleDifference(arc.startAngle, angle) / arc.sweepAngle
  }

  return getPositiveAngleDifference(angle, arc.startAngle) / -arc.sweepAngle
}

const isPointOnArc = (point: PointSchema, arc: ArcPathSegmentSchema): boolean => {
  const progress = getArcProgress(arc, getAngle(arc.center, point))
  return progress >= 0 && progress <= 1
}

const getPositiveAngleDifference = (start: number, end: number): number => {
  const difference = (end - start) % FULL_TURN
  return difference < 0 ? difference + FULL_TURN : difference
}

const getSortedDistinctProgresses = (progresses: readonly BigNumber[]): BigNumber[] => {
  const sortedProgresses = progresses
    .filter((progress) => progress.isGreaterThan(ZERO) && progress.isLessThan(ONE))
    .sort((first, second) => first.comparedTo(second) ?? 0)

  return sortedProgresses.filter((progress, index) => index === 0 || !progress.isEqualTo(sortedProgresses[index - 1]))
}

const isProgressInRange = (progress: BigNumber): boolean => {
  return progress.isGreaterThanOrEqualTo(ZERO) && progress.isLessThanOrEqualTo(ONE)
}

const doRangesOverlap = (
  firstStart: BigNumber,
  firstEnd: BigNumber,
  secondStart: BigNumber,
  secondEnd: BigNumber,
): boolean => {
  const overlapStart = BigNumber.maximum(
    BigNumber.minimum(firstStart, firstEnd),
    BigNumber.minimum(secondStart, secondEnd),
  )
  const overlapEnd = BigNumber.minimum(
    BigNumber.maximum(firstStart, firstEnd),
    BigNumber.maximum(secondStart, secondEnd),
  )

  return overlapStart.isLessThan(overlapEnd)
}

export const pathSegments = {
  intersections,
  split,
  subSegment,
  pointAt,
  midPoint,
  tangentAt,
  length,
  containsPoint,
  linesOverlap,
}
