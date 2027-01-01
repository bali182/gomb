import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { ArcSegment } from './geometry/ArcSegment'
import { joinBoundarySegments } from './joinBoundarySegments'
import { etd } from './testHelpers'

describe('joinBoundarySegments', () => {
  it('joins a rectangle into one closed boundary', () => {
    const boundaries = joinBoundarySegments(etd.ccwRectLines(0, 0, 10, 10))

    expect(boundaries).toHaveLength(1)
    expect(boundaries[0]).toHaveLength(4)
  })

  it('joins a full-circle segment into one closed boundary', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)
    const boundaries = joinBoundarySegments([circle])

    expect(boundaries).toEqual([[circle]])
  })

  it('keeps two loops that touch at one vertex separate', () => {
    const boundaries = joinBoundarySegments([...etd.ccwRectLines(0, 0, 1, 1), ...etd.ccwRectLines(1, 1, 1, 1)])

    expect(boundaries).toHaveLength(2)
    expect(boundaries.map((boundary) => boundary.length).sort((first, second) => first - second)).toEqual([4, 4])
  })

  it('throws when a boundary cannot continue', () => {
    expect(() => {
      joinBoundarySegments([etd.line(0, 0, 10, 0)])
    }).toThrow('A result boundary segment has no continuation.')
  })
})
