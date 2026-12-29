import { describe, expect, it } from 'vitest'

import { PathSegmentSchema } from '../../schemas/pathSegments'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { narrowers } from '../../utils/narrowers'
import { points } from '../../utils/points'
import { rectPath } from './rectPath'

const expectClosed = (segments: PathSegmentSchema[]): void => {
  expect(segments.length).toBeGreaterThan(0)
  expect(points.equals(segments[0].start, segments[segments.length - 1].end)).toBe(true)
  for (let index = 1; index < segments.length; index += 1) {
    expect(points.equals(segments[index - 1].end, segments[index].start)).toBe(true)
  }
  expect(segments.every((segment) => !points.equals(segment.start, segment.end))).toBe(true)
}

describe('rectPath', () => {
  it('creates four lines for a rectangle without rounded corners', () => {
    const path = rectPath(d.rect({ width: 10, height: 10 }), d.cornerRadius())

    expect(path.type).toBe('solid-path')
    expect(path.segments).toHaveLength(4)
    expect(path.segments.every((segment) => segment.type === 'line-path-segment')).toBe(true)
    t.expectPoint(path.segments[0].start, { x: 0, y: 0 })
    t.expectPoint(path.segments[0].end, { x: 10, y: 0 })
    t.expectPoint(path.segments[1].end, { x: 10, y: 10 })
    t.expectPoint(path.segments[2].end, { x: 0, y: 10 })
    t.expectPoint(path.segments[3].end, { x: 0, y: 0 })
    expectClosed(path.segments)
  })

  it('replaces one corner with a quarter arc', () => {
    const path = rectPath(d.rect({ width: 10, height: 10 }), d.cornerRadius({ topRight: 5 }))

    expect(path.segments).toHaveLength(5)
    const arc = path.segments[1]
    expect(arc.type).toBe('arc-path-segment')
    if (narrowers.is.arcPathSegment(arc)) {
      t.expectPoint(arc.start, { x: 5, y: 0 })
      t.expectPoint(arc.end, { x: 10, y: 5 })
      t.expectPoint(arc.center, { x: 5, y: 5 })
      expect(arc.radius.toNumber()).toBe(5)
      expect(arc.startAngle).toBeCloseTo(-Math.PI / 2, 10)
      expect(arc.sweepAngle).toBeCloseTo(Math.PI / 2, 10)
      expect(arc.reversed).toBe(false)
    }
    expectClosed(path.segments)
  })

  it('builds all four different corner arcs', () => {
    const path = rectPath(
      d.rect({ x: 20, y: 30, width: 80, height: 60 }),
      d.cornerRadius({ topLeft: 5, topRight: 10, bottomLeft: 15, bottomRight: 20 }),
    )

    expect(path.segments).toHaveLength(8)
    const arcs = path.segments.filter(narrowers.is.arcPathSegment)
    expect(arcs).toHaveLength(4)
    const expected = [
      { center: { x: 90, y: 40 }, radius: 10, startAngle: -Math.PI / 2, end: { x: 100, y: 40 } },
      { center: { x: 80, y: 70 }, radius: 20, startAngle: 0, end: { x: 80, y: 90 } },
      { center: { x: 35, y: 75 }, radius: 15, startAngle: Math.PI / 2, end: { x: 20, y: 75 } },
      { center: { x: 25, y: 35 }, radius: 5, startAngle: Math.PI, end: { x: 25, y: 30 } },
    ]
    arcs.forEach((arc, index) => {
      t.expectPoint(arc.center, expected[index].center)
      t.expectPoint(arc.end, expected[index].end)
      expect(arc.radius.toNumber()).toBe(expected[index].radius)
      expect(arc.startAngle).toBeCloseTo(expected[index].startAngle, 10)
      expect(arc.sweepAngle).toBeCloseTo(Math.PI / 2, 10)
      expect(arc.reversed).toBe(false)
    })
    expectClosed(path.segments)
  })

  it('creates a circle from four arcs when all radii are half the side', () => {
    const path = rectPath(
      d.rect({ width: 20, height: 20 }),
      d.cornerRadius({ topLeft: 10, topRight: 10, bottomLeft: 10, bottomRight: 10 }),
    )

    expect(path.segments).toHaveLength(4)
    expect(path.segments.every(narrowers.is.arcPathSegment)).toBe(true)
    for (const segment of path.segments) {
      if (narrowers.is.arcPathSegment(segment)) {
        t.expectPoint(segment.center, { x: 10, y: 10 })
        expect(segment.radius.toNumber()).toBe(10)
        expect(segment.sweepAngle).toBeCloseTo(Math.PI / 2, 10)
      }
    }
    expectClosed(path.segments)
  })

  it('omits an individual zero-length side without emptying the path', () => {
    const path = rectPath(d.rect({ width: 20, height: 30 }), d.cornerRadius({ topLeft: 10, topRight: 10 }))

    expect(path.segments).toHaveLength(5)
    expect(path.segments.every(narrowers.is.arcPathSegment)).toBe(false)
    expectClosed(path.segments)
  })

  it('returns an empty path when the width or height is zero', () => {
    expect(rectPath(d.rect({ height: 10 }), d.cornerRadius())).toEqual({ type: 'solid-path', segments: [] })
    expect(rectPath(d.rect({ width: 10 }), d.cornerRadius())).toEqual({ type: 'solid-path', segments: [] })
  })
})
