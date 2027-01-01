import BigNumber from 'bignumber.js'

import { EPSILON, ONE, TWO, ZERO } from '../../../../constants/layout'
import type { PointSchema, RectSchema } from '../../../../schemas/geometry'
import type { PathSegmentIntersectionSchema } from '../../../../schemas/pathSegments'
import { isDefined } from '../../../../utils/isDefined'
import type { ArcSegment } from './ArcSegment'
import { PathSegment } from './PathSegment'

export class LineSegment extends PathSegment {
  constructor(start: PointSchema, end: PointSchema) {
    super(start, end)
  }

  getPointAt(progress: BigNumber): PointSchema {
    return {
      x: this.start.x.plus(this.end.x.minus(this.start.x).times(progress)),
      y: this.start.y.plus(this.end.y.minus(this.start.y).times(progress)),
    }
  }

  getTangentAt(_progress: BigNumber): PointSchema {
    return {
      x: this.end.x.minus(this.start.x),
      y: this.end.y.minus(this.start.y),
    }
  }

  getProgressAtPoint(point: PointSchema): BigNumber | undefined {
    if (!this.containsPoint(point)) {
      return undefined
    }

    const deltaX = this.end.x.minus(this.start.x)
    const deltaY = this.end.y.minus(this.start.y)
    const lengthSquared = deltaX.pow(2).plus(deltaY.pow(2))

    if (lengthSquared.isZero()) {
      return ZERO
    }

    const progress = point.x
      .minus(this.start.x)
      .times(deltaX)
      .plus(point.y.minus(this.start.y).times(deltaY))
      .dividedBy(lengthSquared)

    return BigNumber.minimum(BigNumber.maximum(progress, ZERO), ONE)
  }

  containsPoint(point: PointSchema): boolean {
    const deltaX = this.end.x.minus(this.start.x)
    const deltaY = this.end.y.minus(this.start.y)
    const lengthSquared = deltaX.pow(2).plus(deltaY.pow(2))

    if (lengthSquared.isZero()) {
      return this.arePointsEqual(point, this.start)
    }

    const pointDeltaX = point.x.minus(this.start.x)
    const pointDeltaY = point.y.minus(this.start.y)
    const length = lengthSquared.sqrt()
    const distanceFromLine = deltaX.times(pointDeltaY).minus(deltaY.times(pointDeltaX)).abs().dividedBy(length)

    if (distanceFromLine.isGreaterThan(EPSILON)) {
      return false
    }

    const progress = deltaX.times(pointDeltaX).plus(deltaY.times(pointDeltaY)).dividedBy(lengthSquared)

    return progress.isGreaterThanOrEqualTo(EPSILON.negated()) && progress.isLessThanOrEqualTo(ONE.plus(EPSILON))
  }

  splitAt(progresses: readonly BigNumber[]): PathSegment[] {
    const internalProgresses = this.getInternalProgresses(progresses)
    if (internalProgresses.length === 0) {
      return [this]
    }

    const boundaries = [ZERO, ...internalProgresses, ONE]
    const segments: PathSegment[] = []

    for (let index = 0; index < boundaries.length - 1; index += 1) {
      const startProgress = boundaries[index]
      const endProgress = boundaries[index + 1]
      const start = startProgress.isZero() ? this.start : this.getPointAt(startProgress)
      const end = endProgress.isEqualTo(ONE) ? this.end : this.getPointAt(endProgress)
      segments.push(new LineSegment(start, end))
    }

    return segments
  }

  reverse(): LineSegment {
    return new LineSegment(this.end, this.start)
  }

  getBounds(): RectSchema {
    const x = BigNumber.minimum(this.start.x, this.end.x)
    const y = BigNumber.minimum(this.start.y, this.end.y)

    return {
      x,
      y,
      width: BigNumber.maximum(this.start.x, this.end.x).minus(x),
      height: BigNumber.maximum(this.start.y, this.end.y).minus(y),
    }
  }

  getAreaContribution(): BigNumber {
    return this.start.x.times(this.end.y).minus(this.end.x.times(this.start.y)).dividedBy(TWO)
  }

  getIntersections(other: PathSegment): PathSegmentIntersectionSchema[] {
    if (other instanceof LineSegment) {
      return getLineLineIntersections(this, other)
    }

    return getLineArcIntersections(this, other as ArcSegment)
  }

  isSameGeometry(other: PathSegment): boolean {
    return other instanceof LineSegment && this.haveSameGeometry(other)
  }
}

const getLineLineIntersections = (first: LineSegment, second: LineSegment): PathSegmentIntersectionSchema[] => {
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

  if (
    firstProgress.isLessThan(ZERO) ||
    firstProgress.isGreaterThan(ONE) ||
    secondProgress.isLessThan(ZERO) ||
    secondProgress.isGreaterThan(ONE)
  ) {
    return []
  }

  return [{ firstProgress, secondProgress, point: first.getPointAt(firstProgress) }]
}

export const getLineArcIntersections = (line: LineSegment, arc: ArcSegment): PathSegmentIntersectionSchema[] => {
  const deltaX = line.end.x.minus(line.start.x)
  const deltaY = line.end.y.minus(line.start.y)
  const fromCenterX = line.start.x.minus(arc.center.x)
  const fromCenterY = line.start.y.minus(arc.center.y)
  const a = deltaX.pow(2).plus(deltaY.pow(2))

  if (a.isZero()) {
    return []
  }

  const radius = arc.getRadius()
  const b = TWO.times(fromCenterX.times(deltaX).plus(fromCenterY.times(deltaY)))
  const c = fromCenterX.pow(2).plus(fromCenterY.pow(2)).minus(radius.pow(2))
  const discriminant = b.pow(2).minus(TWO.times(TWO).times(a).times(c))

  if (discriminant.isNegative()) {
    return []
  }

  const discriminantRoot = discriminant.sqrt()
  const denominator = TWO.times(a)
  const progresses = sortDistinctProgresses([
    b.negated().minus(discriminantRoot).dividedBy(denominator),
    b.negated().plus(discriminantRoot).dividedBy(denominator),
  ])
  const intersections: PathSegmentIntersectionSchema[] = []

  for (const lineProgress of progresses) {
    if (lineProgress.isLessThan(ZERO) || lineProgress.isGreaterThan(ONE)) {
      continue
    }

    const point = line.getPointAt(lineProgress)
    const arcProgress = arc.getProgressAtPoint(point)

    if (!isDefined(arcProgress)) {
      continue
    }

    intersections.push({ firstProgress: lineProgress, secondProgress: arcProgress, point })
  }

  return intersections
}

const sortDistinctProgresses = (progresses: readonly BigNumber[]): BigNumber[] => {
  const sorted = [...progresses].sort((first, second) => first.comparedTo(second) ?? 0)

  return sorted.filter((progress, index) => {
    return index === 0 || !progress.isEqualTo(sorted[index - 1])
  })
}
