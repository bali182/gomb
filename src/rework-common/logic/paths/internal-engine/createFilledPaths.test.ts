import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { createFilledPaths } from './createFilledPaths'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'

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

const clockwiseRectangle = (x: number, y: number, width: number, height: number) => {
  return [
    line(x, y, x, y + height),
    line(x, y + height, x + width, y + height),
    line(x + width, y + height, x + width, y),
    line(x + width, y, x, y),
  ]
}

describe('createFilledPaths', () => {
  it('groups a clockwise boundary as a hole of its containing outline', () => {
    const paths = createFilledPaths([rectangle(0, 0, 10, 10), clockwiseRectangle(2, 2, 6, 6)])

    expect(paths).toHaveLength(1)
    expect(paths[0].holes).toHaveLength(1)
    expect(paths[0].contains(d.point(1, 1))).toBe(true)
    expect(paths[0].contains(d.point(5, 5))).toBe(false)
  })

  it('keeps a material island inside a hole', () => {
    const paths = createFilledPaths([rectangle(0, 0, 10, 10), clockwiseRectangle(2, 2, 6, 6), rectangle(4, 4, 2, 2)])

    expect(paths).toHaveLength(2)
    expect(paths.filter((path) => path.holes.length === 1)).toHaveLength(1)
    expect(paths.some((path) => path.contains(d.point(5, 5)))).toBe(true)
  })

  it('drops zero-area boundaries', () => {
    const paths = createFilledPaths([[line(0, 0, 10, 0), line(10, 0, 0, 0)]])

    expect(paths).toEqual([])
  })

  it('returns empty paths for empty input', () => {
    expect(createFilledPaths([])).toEqual([])
    expect(new FilledPath([], []).contains(d.point(0, 0))).toBe(false)
  })
})
