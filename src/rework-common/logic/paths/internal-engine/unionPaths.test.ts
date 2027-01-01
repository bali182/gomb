import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { etd } from './testHelpers'
import { unionPaths } from './unionPaths'

describe('unionPaths', () => {
  it('unites overlapping rectangles', () => {
    const result = unionPaths([etd.ccwRect(0, 0, 10, 10), etd.ccwRect(5, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(etd.area(result[0])).toBeCloseTo(150)
    expect(result[0].contains(d.point(7, 5))).toBe(true)
  })

  it('keeps disjoint rectangles as separate paths', () => {
    const result = unionPaths([etd.ccwRect(0, 0, 10, 10), etd.ccwRect(30, 0, 10, 10)])

    expect(result).toHaveLength(2)
    expect(result.reduce((area, path) => area + etd.area(path), 0)).toBeCloseTo(200)
  })

  it('returns no paths for empty input', () => {
    expect(unionPaths([])).toEqual([])
  })
})
