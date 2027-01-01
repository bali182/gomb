import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { deduplicateSegments } from './deduplicateSegments'
import { ArcSegment } from './geometry/ArcSegment'
import { LineSegment } from './geometry/LineSegment'

describe('deduplicateSegments', () => {
  it('removes identical lines regardless of direction', () => {
    const first = new LineSegment(d.point(0, 0), d.point(10, 0))
    const second = new LineSegment(d.point(10, 0), d.point(0, 0))

    expect(deduplicateSegments([first, second])).toHaveLength(1)
  })

  it('removes identical arcs regardless of direction', () => {
    const first = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(0, 10), false)
    const second = first.reverse()

    expect(deduplicateSegments([first, second])).toHaveLength(1)
  })

  it('keeps the two different arcs between the same endpoints', () => {
    const upper = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(-10, 0), false)
    const lower = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(-10, 0), true)

    expect(deduplicateSegments([upper, lower])).toHaveLength(2)
  })
})
