import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'
import { subtractPaths } from './subtractPaths'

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
  const getSegmentsArea = (segments: readonly LineSegment[]): number => {
    return segments.reduce((area, segment) => area + segment.getAreaContribution().toNumber(), 0)
  }

  return (
    getSegmentsArea(path.outline as LineSegment[]) +
    path.holes.reduce((area, hole) => {
      return area + getSegmentsArea(hole as LineSegment[])
    }, 0)
  )
}

describe('subtractPaths', () => {
  it('cuts a hole when the removed rectangle is inside', () => {
    const result = subtractPaths([rectangle(0, 0, 10, 10)], [rectangle(2, 2, 2, 2)])

    expect(result).toHaveLength(1)
    expect(result[0].holes).toHaveLength(1)
    expect(getPathArea(result[0])).toBeCloseTo(96)
    expect(result[0].contains(d.point(1, 1))).toBe(true)
    expect(result[0].contains(d.point(3, 3))).toBe(false)
  })

  it('removes nothing when the rectangles are disjoint', () => {
    const result = subtractPaths([rectangle(0, 0, 10, 10)], [rectangle(20, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(result[0].holes).toHaveLength(0)
    expect(getPathArea(result[0])).toBeCloseTo(100)
  })

  it('returns no paths when removing the same rectangle', () => {
    expect(subtractPaths([rectangle(0, 0, 10, 10)], [rectangle(0, 0, 10, 10)])).toEqual([])
  })
})
