import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'
import { intersectPaths } from './intersectPaths'

const line = (startX: number, startY: number, endX: number, endY: number) => {
  return new LineSegment(d.point(startX, startY), d.point(endX, endY))
}

const rectangle = (x: number, y: number, width: number, height: number) => {
  return new FilledPath(
    [
      line(x, y, x + width, y),
      line(x + width, y, x + width, y + height),
      line(x + width, y + height, x, y + height),
      line(x, y + height, x, y),
    ],
    [],
  )
}

const getPathArea = (path: FilledPath): number => {
  return path.outline.reduce((area, segment) => area + segment.getAreaContribution().toNumber(), 0)
}

describe('intersectPaths', () => {
  it('intersects overlapping rectangles', () => {
    const result = intersectPaths([rectangle(0, 0, 10, 10)], [rectangle(5, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(getPathArea(result[0])).toBeCloseTo(50)
    expect(result[0].contains(d.point(7, 5))).toBe(true)
    expect(result[0].contains(d.point(2, 5))).toBe(false)
  })

  it('returns no paths for disjoint rectangles', () => {
    expect(intersectPaths([rectangle(0, 0, 10, 10)], [rectangle(20, 0, 10, 10)])).toEqual([])
  })

  it('keeps a rectangle when intersecting it with itself', () => {
    const rectanglePath = rectangle(0, 0, 10, 10)
    const result = intersectPaths([rectanglePath], [rectanglePath])

    expect(result).toHaveLength(1)
    expect(getPathArea(result[0])).toBeCloseTo(100)
  })
})
