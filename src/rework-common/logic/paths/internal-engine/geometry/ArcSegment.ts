import BigNumber from 'bignumber.js'

import { EPSILON, FULL_TURN, ONE, TWO, ZERO } from '../../../../constants/layout'
import type { PointSchema, RectSchema } from '../../../../schemas/geometry'
import type { PathSegmentIntersectionSchema } from '../../../../schemas/pathSegments'
import { isDefined } from '../../../../utils/isDefined'
import type { LineSegment } from './LineSegment'
import { getLineArcIntersections } from './LineSegment'
import { PathSegment } from './PathSegment'

const getPositiveAngleDifference = (start: number, end: number): number => {
  const difference = (end - start) % FULL_TURN
  return difference < 0 ? difference + FULL_TURN : difference
}

export class ArcSegment extends PathSegment {
  readonly center: PointSchema
  readonly clockwise: boolean

  constructor(center: PointSchema, start: PointSchema, end: PointSchema, clockwise: boolean) {
    super(start, end)
    this.center = center
    this.clockwise = clockwise
  }

  getRadius(): BigNumber {
    return this.getPointDistance(this.center, this.start)
  }

  getStartAngle(): number {
    return Math.atan2(this.start.y.minus(this.center.y).toNumber(), this.start.x.minus(this.center.x).toNumber())
  }

  getSweepAngle(): number {
    if (this.isFullCircle()) {
      return this.clockwise ? -FULL_TURN : FULL_TURN
    }

    const startAngle = this.getStartAngle()
    const endAngle = this.getEndAngle()

    return this.clockwise
      ? -getPositiveAngleDifference(endAngle, startAngle)
      : getPositiveAngleDifference(startAngle, endAngle)
  }

  getPointAt(progress: BigNumber): PointSchema {
    const angle = this.getStartAngle() + this.getSweepAngle() * progress.toNumber()
    const radius = this.getRadius()

    return {
      x: this.center.x.plus(new BigNumber(Math.cos(angle)).times(radius)),
      y: this.center.y.plus(new BigNumber(Math.sin(angle)).times(radius)),
    }
  }

  getTangentAt(progress: BigNumber): PointSchema {
    const angle = this.getStartAngle() + this.getSweepAngle() * progress.toNumber()
    const direction = this.getSweepAngle() < 0 ? -1 : 1

    return {
      x: new BigNumber(-Math.sin(angle) * direction),
      y: new BigNumber(Math.cos(angle) * direction),
    }
  }

  getProgressAtPoint(point: PointSchema): BigNumber | undefined {
    if (!this.containsPoint(point)) {
      return undefined
    }

    const angle = Math.atan2(point.y.minus(this.center.y).toNumber(), point.x.minus(this.center.x).toNumber())
    const progress = this.getAngularProgress(angle)

    if (progress < 0 || progress > 1) {
      return undefined
    }

    return new BigNumber(Math.min(1, Math.max(0, progress)))
  }

  containsPoint(point: PointSchema): boolean {
    const radius = this.getRadius()
    const distanceSquared = point.x.minus(this.center.x).pow(2).plus(point.y.minus(this.center.y).pow(2))
    const minimumRadius = BigNumber.maximum(radius.minus(EPSILON), ZERO)
    const maximumRadius = radius.plus(EPSILON)

    if (distanceSquared.isLessThan(minimumRadius.pow(2)) || distanceSquared.isGreaterThan(maximumRadius.pow(2))) {
      return false
    }

    const angle = Math.atan2(point.y.minus(this.center.y).toNumber(), point.x.minus(this.center.x).toNumber())
    const progress = new BigNumber(this.getAngularProgress(angle))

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
      segments.push(new ArcSegment(this.center, start, end, this.clockwise))
    }

    return segments
  }

  reverse(): ArcSegment {
    return new ArcSegment(this.center, this.end, this.start, !this.clockwise)
  }

  getBounds(): RectSchema {
    const radius = this.getRadius()

    return {
      x: this.center.x.minus(radius),
      y: this.center.y.minus(radius),
      width: TWO.times(radius),
      height: TWO.times(radius),
    }
  }

  getAreaContribution(): BigNumber {
    const radius = this.getRadius()
    const sweepAngle = this.getSweepAngle()

    return this.center.x
      .times(this.end.y.minus(this.start.y))
      .minus(this.center.y.times(this.end.x.minus(this.start.x)))
      .plus(radius.pow(2).times(sweepAngle))
      .dividedBy(TWO)
  }

  getIntersections(other: PathSegment): PathSegmentIntersectionSchema[] {
    if (other instanceof ArcSegment) {
      return getArcArcIntersections(this, other)
    }

    const line = other as LineSegment

    return getLineArcIntersections(line, this).map((intersection) => {
      return {
        firstProgress: intersection.secondProgress,
        secondProgress: intersection.firstProgress,
        point: intersection.point,
      }
    })
  }

  isSameGeometry(other: PathSegment): boolean {
    return other instanceof ArcSegment && this.haveSameGeometry(other)
  }

  private getEndAngle(): number {
    return Math.atan2(this.end.y.minus(this.center.y).toNumber(), this.end.x.minus(this.center.x).toNumber())
  }

  private isFullCircle(): boolean {
    return this.start.x.isEqualTo(this.end.x) && this.start.y.isEqualTo(this.end.y)
  }

  private getAngularProgress(angle: number): number {
    const sweepAngle = this.getSweepAngle()
    const sweepMagnitude = Math.abs(sweepAngle)

    if (sweepMagnitude === 0) {
      return 0
    }

    if (this.clockwise) {
      return getPositiveAngleDifference(angle, this.getStartAngle()) / sweepMagnitude
    }

    return getPositiveAngleDifference(this.getStartAngle(), angle) / sweepMagnitude
  }
}

const getArcArcIntersections = (first: ArcSegment, second: ArcSegment): PathSegmentIntersectionSchema[] => {
  const centerDeltaX = second.center.x.minus(first.center.x)
  const centerDeltaY = second.center.y.minus(first.center.y)
  const centerDistance = centerDeltaX.pow(2).plus(centerDeltaY.pow(2)).sqrt()
  const firstRadius = first.getRadius()
  const secondRadius = second.getRadius()

  if (centerDistance.isZero() || centerDistance.isGreaterThan(firstRadius.plus(secondRadius))) {
    return []
  }

  if (centerDistance.isLessThan(firstRadius.minus(secondRadius).abs())) {
    return []
  }

  const firstDistance = firstRadius
    .pow(2)
    .minus(secondRadius.pow(2))
    .plus(centerDistance.pow(2))
    .dividedBy(TWO.times(centerDistance))
  const heightSquared = firstRadius.pow(2).minus(firstDistance.pow(2))

  if (heightSquared.isNegative()) {
    return []
  }

  const height = heightSquared.sqrt()
  const baseX = first.center.x.plus(centerDeltaX.dividedBy(centerDistance).times(firstDistance))
  const baseY = first.center.y.plus(centerDeltaY.dividedBy(centerDistance).times(firstDistance))
  const offsetX = centerDeltaY.negated().dividedBy(centerDistance).times(height)
  const offsetY = centerDeltaX.dividedBy(centerDistance).times(height)
  const points: PointSchema[] = [
    { x: baseX.plus(offsetX), y: baseY.plus(offsetY) },
    { x: baseX.minus(offsetX), y: baseY.minus(offsetY) },
  ]
  const intersections: PathSegmentIntersectionSchema[] = []

  for (const point of points) {
    if (
      intersections.some((intersection) => {
        return intersection.point.x.isEqualTo(point.x) && intersection.point.y.isEqualTo(point.y)
      })
    ) {
      continue
    }

    const firstProgress = first.getProgressAtPoint(point)
    const secondProgress = second.getProgressAtPoint(point)

    if (!isDefined(firstProgress) || !isDefined(secondProgress)) {
      continue
    }

    intersections.push({ firstProgress, secondProgress, point })
  }

  return intersections
}
