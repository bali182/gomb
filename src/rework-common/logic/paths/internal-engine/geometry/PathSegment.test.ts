import { describe, expect, it } from 'vitest'

import { EPSILON } from '../../../../constants/layout'
import { d } from '../../../../testData'
import { LineSegment } from './LineSegment'

describe('PathSegment', () => {
  it('returns a point on each side of a segment', () => {
    const segment = new LineSegment(d.point(0, 0), d.point(10, 0))
    const [left, right] = segment.getLeftAndRightPoints()

    expect(left.x.toNumber()).toBeCloseTo(5)
    expect(left.y.isEqualTo(EPSILON)).toBe(true)
    expect(right.x.toNumber()).toBeCloseTo(5)
    expect(right.y.isEqualTo(EPSILON.negated())).toBe(true)
  })
})
