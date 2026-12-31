import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { ArcSegment } from './geometry/ArcSegment'
import { LineSegment } from './geometry/LineSegment'
import { joinBoundarySegments } from './joinBoundarySegments'

const line = (startX: number, startY: number, endX: number, endY: number) => {
  return new LineSegment(d.point(startX, startY), d.point(endX, endY))
}

const rectangle = (x: number, y: number, width: number, height: number) => {
  return [
    line(x, y, x + width, y),
    line(x + width, y, x + width, y + height),
    line(x + width, y + height, x, y + height),
    line(x, y + height, x, y),
  ]
}

describe('joinBoundarySegments', () => {
  it('joins a rectangle into one closed boundary', () => {
    const boundaries = joinBoundarySegments(rectangle(0, 0, 10, 10))

    expect(boundaries).toHaveLength(1)
    expect(boundaries[0]).toHaveLength(4)
  })

  it('joins a full-circle segment into one closed boundary', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)
    const boundaries = joinBoundarySegments([circle])

    expect(boundaries).toEqual([[circle]])
  })

  it('keeps two loops that touch at one vertex separate', () => {
    const boundaries = joinBoundarySegments([...rectangle(0, 0, 1, 1), ...rectangle(1, 1, 1, 1)])

    expect(boundaries).toHaveLength(2)
    expect(boundaries.map((boundary) => boundary.length).sort((first, second) => first - second)).toEqual([4, 4])
  })

  it('throws when a boundary cannot continue', () => {
    expect(() => {
      joinBoundarySegments([line(0, 0, 10, 0)])
    }).toThrow('A result boundary segment has no continuation.')
  })
})
