import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'
import { getBoundarySegments } from './getBoundarySegments'

describe('getBoundarySegments', () => {
  it('collects outline and hole segments', () => {
    const first = new LineSegment(d.point(0, 0), d.point(10, 0))
    const second = new LineSegment(d.point(10, 0), d.point(10, 10))
    const hole = new LineSegment(d.point(2, 2), d.point(4, 2))
    const path = new FilledPath([first, second], [[hole]])

    expect(getBoundarySegments([path])).toEqual([first, second, hole])
  })

  it('returns no segments for an empty path', () => {
    expect(getBoundarySegments([new FilledPath([], [])])).toEqual([])
  })
})
