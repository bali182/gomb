import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { EPSILON, FULL_TURN } from '../../../../constants/layout'
import { d } from '../../../../testData'
import { ArcSegment } from './ArcSegment'
import { LineSegment } from './LineSegment'

describe('ArcSegment', () => {
  const arc = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(0, 10), false)

  it('derives its radius and angles from its centre, endpoints, and direction', () => {
    expect(arc.getRadius().toNumber()).toBe(10)
    expect(arc.getStartAngle()).toBeCloseTo(0)
    expect(arc.getSweepAngle()).toBeCloseTo(Math.PI / 2)
    expect(arc.getPointAt(new BigNumber(0.5)).x.toNumber()).toBeCloseTo(10 / Math.SQRT2)
    expect(arc.getTangentAt(new BigNumber(0)).x.toNumber()).toBeCloseTo(0)
    expect(arc.getTangentAt(new BigNumber(0)).y.toNumber()).toBeCloseTo(1)
  })

  it('tests points, progress, and geometry equality', () => {
    const point = arc.getPointAt(new BigNumber(0.5))

    expect(arc.getProgressAtPoint(point)?.toNumber()).toBeCloseTo(0.5)
    expect(arc.containsPoint(d.point(10, 0))).toBe(true)
    expect(arc.containsPoint(d.point(-10, 0))).toBe(false)
    expect(arc.reverse().isSameGeometry(arc)).toBe(true)
  })

  it('splits and reverses an arc', () => {
    const pieces = arc.splitAt([new BigNumber(0.5)])
    const reversed = arc.reverse()

    expect(pieces).toHaveLength(2)
    expect(pieces[0].start).toEqual(arc.start)
    expect(pieces[1].end).toEqual(arc.end)
    expect(reversed.start).toEqual(arc.end)
    expect(reversed.end).toEqual(arc.start)
    expect(reversed.clockwise).toBe(true)
  })

  it('represents a full circle when start and end are equal', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)

    expect(circle.getSweepAngle()).toBeCloseTo(FULL_TURN)
    expect(circle.getBounds()).toEqual(d.rect({ x: -10, y: -10, width: 20, height: 20 }))
    expect(circle.getAreaContribution().toNumber()).toBeCloseTo(Math.PI * 100)
    expect(circle.getPointAt(new BigNumber(0.25)).y.toNumber()).toBeCloseTo(10)
    expect(circle.getAreaContribution().isPositive()).toBe(true)
  })

  it('intersects lines and other arcs', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)
    const lineIntersections = circle.getIntersections(new LineSegment(d.point(0, -20), d.point(0, 20)))
    const otherCircle = new ArcSegment(d.point(10, 0), d.point(20, 0), d.point(20, 0), false)
    const arcIntersections = circle.getIntersections(otherCircle)

    expect(lineIntersections).toHaveLength(2)
    expect(lineIntersections.map((intersection) => Math.abs(intersection.point.y.toNumber()))).toEqual([
      expect.closeTo(10),
      expect.closeTo(10),
    ])
    expect(arcIntersections).toHaveLength(2)
    expect(arcIntersections.every((intersection) => intersection.point.x.minus(5).abs().isLessThan(EPSILON))).toBe(true)
  })
})
