import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'
import { unionPaths } from './unionPaths'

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

describe('unionPaths', () => {
  it('unites overlapping rectangles', () => {
    const result = unionPaths([rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(getPathArea(result[0])).toBeCloseTo(150)
    expect(result[0].contains(d.point(7, 5))).toBe(true)
  })

  it('keeps disjoint rectangles as separate paths', () => {
    const result = unionPaths([rectangle(0, 0, 10, 10), rectangle(30, 0, 10, 10)])

    expect(result).toHaveLength(2)
    expect(result.reduce((area, path) => area + getPathArea(path), 0)).toBeCloseTo(200)
  })

  it('returns no paths for empty input', () => {
    expect(unionPaths([])).toEqual([])
  })
})
