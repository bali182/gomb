import BigNumber from 'bignumber.js'

import { EPSILON, ONE, ZERO } from '../../../../constants/layout'
import type { PointSchema, RectSchema } from '../../../../schemas/geometry'
import type { PathSegmentIntersectionSchema } from '../../../../schemas/pathSegments'

const HALF = new BigNumber(0.5)

export abstract class PathSegment {
  readonly start: PointSchema
  readonly end: PointSchema

  protected constructor(start: PointSchema, end: PointSchema) {
    this.start = start
    this.end = end
  }

  abstract getPointAt(progress: BigNumber): PointSchema
  abstract getTangentAt(progress: BigNumber): PointSchema
  abstract getProgressAtPoint(point: PointSchema): BigNumber | undefined
  abstract containsPoint(point: PointSchema): boolean
  abstract splitAt(progresses: readonly BigNumber[]): PathSegment[]
  abstract reverse(): PathSegment
  abstract getBounds(): RectSchema
  abstract getAreaContribution(): BigNumber
  abstract getIntersections(other: PathSegment): PathSegmentIntersectionSchema[]
  abstract isSameGeometry(other: PathSegment): boolean

  getLeftAndRightPoints(): readonly [PointSchema, PointSchema] {
    const midpoint = this.getPointAt(HALF)
    const tangent = this.getTangentAt(HALF)
    const tangentLength = this.getPointDistance(tangent, ZERO_POINT)

    if (tangentLength.isZero()) {
      throw new Error('A path segment must have a tangent.')
    }

    const offsetX = tangent.y.negated().dividedBy(tangentLength).times(EPSILON)
    const offsetY = tangent.x.dividedBy(tangentLength).times(EPSILON)

    return [
      { x: midpoint.x.plus(offsetX), y: midpoint.y.plus(offsetY) },
      { x: midpoint.x.minus(offsetX), y: midpoint.y.minus(offsetY) },
    ]
  }

  protected arePointsEqual(first: PointSchema, second: PointSchema): boolean {
    return (
      first.x.minus(second.x).abs().isLessThanOrEqualTo(EPSILON) &&
      first.y.minus(second.y).abs().isLessThanOrEqualTo(EPSILON)
    )
  }

  protected haveSameGeometry(other: PathSegment): boolean {
    const sameEnds = this.arePointsEqual(this.start, other.start) && this.arePointsEqual(this.end, other.end)
    const reversedEnds = this.arePointsEqual(this.start, other.end) && this.arePointsEqual(this.end, other.start)

    if (!sameEnds && !reversedEnds) {
      return false
    }

    return this.arePointsEqual(this.getPointAt(HALF), other.getPointAt(HALF))
  }

  protected getSortedDistinctProgresses(progresses: readonly BigNumber[]): BigNumber[] {
    const sorted = [...progresses].sort((first, second) => first.comparedTo(second) ?? 0)

    return sorted.filter((progress, index) => {
      return index === 0 || !progress.isEqualTo(sorted[index - 1])
    })
  }

  protected getInternalProgresses(progresses: readonly BigNumber[]): BigNumber[] {
    return this.getSortedDistinctProgresses(
      progresses.filter((progress) => {
        return progress.isGreaterThan(ZERO) && progress.isLessThan(ONE)
      }),
    )
  }

  protected getPointDistance(first: PointSchema, second: PointSchema): BigNumber {
    const deltaX = first.x.minus(second.x)
    const deltaY = first.y.minus(second.y)

    return deltaX.pow(2).plus(deltaY.pow(2)).sqrt()
  }
}

const ZERO_POINT: PointSchema = { x: ZERO, y: ZERO }
