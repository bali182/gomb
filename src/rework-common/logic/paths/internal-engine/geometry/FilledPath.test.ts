import { describe, expect, it } from 'vitest'

import { d } from '../../../../testData'
import { FilledPath } from './FilledPath'
import { LineSegment } from './LineSegment'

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

describe('FilledPath', () => {
  const path = new FilledPath(rectangle(0, 0, 10, 10), [rectangle(3, 3, 4, 4)])

  it('contains points inside its outline and outside its holes', () => {
    expect(path.contains(d.point(1, 1))).toBe(true)
    expect(path.contains(d.point(5, 5))).toBe(false)
    expect(path.contains(d.point(-1, 5))).toBe(false)
    expect(path.contains(d.point(11, 5))).toBe(false)
  })

  it('treats an empty outline as empty', () => {
    expect(new FilledPath([], []).contains(d.point(0, 0))).toBe(false)
  })
})
