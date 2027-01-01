import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { subtractPaths } from './subtractPaths'
import { etd } from './testHelpers'

describe('subtractPaths', () => {
  it('cuts a hole when the removed rectangle is inside', () => {
    const result = subtractPaths([etd.ccwRect(0, 0, 10, 10)], [etd.ccwRect(2, 2, 2, 2)])

    expect(result).toHaveLength(1)
    expect(result[0].holes).toHaveLength(1)
    expect(etd.area(result[0])).toBeCloseTo(96)
    expect(result[0].contains(d.point(1, 1))).toBe(true)
    expect(result[0].contains(d.point(3, 3))).toBe(false)
  })

  it('removes nothing when the rectangles are disjoint', () => {
    const result = subtractPaths([etd.ccwRect(0, 0, 10, 10)], [etd.ccwRect(20, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(result[0].holes).toHaveLength(0)
    expect(etd.area(result[0])).toBeCloseTo(100)
  })

  it('returns no paths when removing the same rectangle', () => {
    expect(subtractPaths([etd.ccwRect(0, 0, 10, 10)], [etd.ccwRect(0, 0, 10, 10)])).toEqual([])
  })
})
