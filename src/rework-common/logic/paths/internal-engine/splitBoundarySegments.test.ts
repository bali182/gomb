import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { ArcSegment } from './geometry/ArcSegment'
import { LineSegment } from './geometry/LineSegment'
import { splitBoundarySegments } from './splitBoundarySegments'

const line = (startX: number, startY: number, endX: number, endY: number) => {
  return new LineSegment(d.point(startX, startY), d.point(endX, endY))
}

describe('splitBoundarySegments', () => {
  it('splits two crossing lines', () => {
    const segments = splitBoundarySegments([line(0, 0, 10, 0), line(5, -5, 5, 5)])

    expect(segments).toHaveLength(4)
  })

  it('splits overlapping lines at each other’s endpoints', () => {
    const segments = splitBoundarySegments([line(0, 0, 10, 0), line(5, 0, 15, 0)])

    expect(segments).toHaveLength(4)
  })

  it('leaves segments that only share an endpoint intact', () => {
    const segments = splitBoundarySegments([line(0, 0, 5, 0), line(5, 0, 5, 5)])

    expect(segments).toHaveLength(2)
  })

  it('splits a line and a circular arc at their intersections', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)
    const segments = splitBoundarySegments([circle, line(5, -20, 5, 20)])

    expect(segments).toHaveLength(6)
  })

  it('splits overlapping arcs at their shared endpoints', () => {
    const root = 10 / Math.SQRT2
    const first = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(0, 10), false)
    const second = new ArcSegment(d.point(0, 0), d.point(root, root), d.point(-10, 0), false)
    const segments = splitBoundarySegments([first, second])

    expect(segments).toHaveLength(4)
    expect(segments.some((segment) => segment.start.x.isEqualTo(new BigNumber(root)))).toBe(true)
  })
})
