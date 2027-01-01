import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { intersectPaths } from './intersectPaths'
import { etd } from './testHelpers'

describe('intersectPaths', () => {
  it('intersects overlapping rectangles', () => {
    const result = intersectPaths([etd.ccwRect(0, 0, 10, 10)], [etd.ccwRect(5, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(etd.area(result[0])).toBeCloseTo(50)
    expect(result[0].contains(d.point(7, 5))).toBe(true)
    expect(result[0].contains(d.point(2, 5))).toBe(false)
  })

  it('returns no paths for disjoint rectangles', () => {
    expect(intersectPaths([etd.ccwRect(0, 0, 10, 10)], [etd.ccwRect(20, 0, 10, 10)])).toEqual([])
  })

  it('keeps a rectangle when intersecting it with itself', () => {
    const rectanglePath = etd.ccwRect(0, 0, 10, 10)
    const result = intersectPaths([rectanglePath], [rectanglePath])

    expect(result).toHaveLength(1)
    expect(etd.area(result[0])).toBeCloseTo(100)
  })
})
