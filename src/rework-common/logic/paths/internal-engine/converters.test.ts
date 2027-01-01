import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { narrowers } from '../../../utils/narrowers'
import { converters } from './converters'
import { ArcSegment } from './geometry/ArcSegment'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'

describe('converters', () => {
  it('converts stored lines and arcs into engine segments', () => {
    const arc = d.arcPathSegment({
      center: d.point(0, 0),
      start: d.point(10, 0),
      end: d.point(0, 10),
      radius: new BigNumber(10),
      reversed: false,
      startAngle: 0,
      sweepAngle: Math.PI / 2,
    })
    const path = converters.toFilledPath(
      d.solidPath({
        segments: [d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) }), arc],
      }),
    )
    const engineArc = path.outline[1]

    expect(path.outline[0]).toBeInstanceOf(LineSegment)
    expect(engineArc).toBeInstanceOf(ArcSegment)
    if (!(engineArc instanceof ArcSegment)) {
      throw new Error('Expected an engine arc.')
    }

    expect(engineArc.start).toEqual(d.point(10, 0))
    expect(engineArc.end).toEqual(d.point(0, 10))
    expect(engineArc.center).toEqual(d.point(0, 0))
    expect(engineArc.clockwise).toBe(false)
    expect(engineArc.getRadius().toNumber()).toBe(10)
  })

  it('converts engine segments back into the stored schema', () => {
    const arc = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(0, 10), false)
    const result = converters.fromFilledPath(new FilledPath([arc], []))
    const segment = result.segments[0]

    expect(result.type).toBe('solid-path')
    expect(narrowers.is.arcPathSegment(segment)).toBe(true)
    if (!narrowers.is.arcPathSegment(segment)) {
      throw new Error('Expected a stored arc.')
    }

    expect(segment.center).toEqual(d.point(0, 0))
    expect(segment.start).toEqual(d.point(10, 0))
    expect(segment.end).toEqual(d.point(0, 10))
    expect(segment.radius.toNumber()).toBe(10)
    expect(segment.reversed).toBe(false)
    expect(segment.startAngle).toBeCloseTo(0)
    expect(segment.sweepAngle).toBeCloseTo(Math.PI / 2)
  })

  it('round-trips a full circle', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)
    const stored = converters.fromFilledPath(new FilledPath([circle], []))
    const segment = stored.segments[0]

    if (!narrowers.is.arcPathSegment(segment)) {
      throw new Error('Expected a stored arc.')
    }

    expect(segment.sweepAngle).toBeCloseTo(Math.PI * 2)
    expect(segment.reversed).toBe(false)

    const converted = converters.toFilledPath(stored)
    const engineCircle = converted.outline[0]

    expect(engineCircle).toBeInstanceOf(ArcSegment)
    if (!(engineCircle instanceof ArcSegment)) {
      throw new Error('Expected an engine arc.')
    }

    expect(engineCircle.isSameGeometry(circle)).toBe(true)
  })

  it('drops zero-length lines and zero-sweep arcs', () => {
    const degenerateArc = d.arcPathSegment({
      center: d.point(0, 0),
      start: d.point(10, 0),
      end: d.point(10, 0),
      radius: new BigNumber(10),
      sweepAngle: 0,
    })
    const path = converters.toFilledPath(
      d.solidPath({
        segments: [
          d.linePathSegment({ start: d.point(0, 0), end: d.point(0, 0) }),
          degenerateArc,
          d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) }),
        ],
      }),
    )

    expect(path.outline).toHaveLength(1)
    expect(path.outline[0]).toBeInstanceOf(LineSegment)
  })

  it('converts a cutout with holes', () => {
    const outer = [
      d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) }),
      d.linePathSegment({ start: d.point(10, 0), end: d.point(10, 10) }),
      d.linePathSegment({ start: d.point(10, 10), end: d.point(0, 10) }),
      d.linePathSegment({ start: d.point(0, 10), end: d.point(0, 0) }),
    ]
    const hole = [
      d.linePathSegment({ start: d.point(2, 2), end: d.point(8, 2) }),
      d.linePathSegment({ start: d.point(8, 2), end: d.point(8, 8) }),
      d.linePathSegment({ start: d.point(8, 8), end: d.point(2, 8) }),
      d.linePathSegment({ start: d.point(2, 8), end: d.point(2, 2) }),
    ]
    const path = converters.toFilledPath(d.cutoutPath({ segments: outer, holes: [d.solidPath({ segments: hole })] }))

    expect(path.holes).toHaveLength(1)
    expect(path.contains(d.point(1, 1))).toBe(true)
    expect(path.contains(d.point(5, 5))).toBe(false)
  })
})
