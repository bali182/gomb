import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { d } from '../../../../testData'
import { ArcSegment } from './ArcSegment'
import { LineSegment } from './LineSegment'

describe('LineSegment', () => {
  const segment = new LineSegment(d.point(0, 0), d.point(10, 0))

  it('interpolates points and computes progress', () => {
    const midpoint = segment.getPointAt(new BigNumber(0.25))

    expect(midpoint.x.toNumber()).toBe(2.5)
    expect(midpoint.y.toNumber()).toBe(0)
    expect(segment.getTangentAt(new BigNumber(0.25))).toEqual({ x: d.point(10, 0).x, y: d.point(0, 0).y })
    expect(segment.getProgressAtPoint(d.point(4, 0))?.toNumber()).toBe(0.4)
    expect(segment.getProgressAtPoint(d.point(4, 1))).toBeUndefined()
    expect(segment.containsPoint(d.point(4, 0))).toBe(true)
    expect(segment.containsPoint(d.point(4, 1))).toBe(false)
  })

  it('splits and reverses while preserving the geometry', () => {
    const pieces = segment.splitAt([new BigNumber(0.5)])

    expect(pieces).toHaveLength(2)
    expect(pieces[0].end.x.toNumber()).toBe(5)
    expect(pieces[1].start.x.toNumber()).toBe(5)
    expect(segment.reverse().start).toEqual(segment.end)
    expect(segment.reverse().isSameGeometry(segment)).toBe(true)
  })

  it('computes bounds and signed area', () => {
    const segmentFromRightToLeft = new LineSegment(d.point(10, 10), d.point(0, 10))
    const bounds = segmentFromRightToLeft.getBounds()

    expect(bounds).toEqual(d.rect({ x: 0, y: 10, width: 10, height: 0 }))
    expect(segmentFromRightToLeft.getAreaContribution().toNumber()).toBe(50)
  })

  it('intersects other lines', () => {
    const intersections = segment.getIntersections(new LineSegment(d.point(5, -5), d.point(5, 5)))

    expect(intersections).toHaveLength(1)
    expect(intersections[0].point.x.toNumber()).toBe(5)
    expect(intersections[0].point.y.toNumber()).toBe(0)
    expect(intersections[0].firstProgress.toNumber()).toBe(0.5)
    expect(intersections[0].secondProgress.toNumber()).toBe(0.5)
  })

  it('intersects circular arcs', () => {
    const circle = new ArcSegment(d.point(0, 0), d.point(10, 0), d.point(10, 0), false)
    const intersections = new LineSegment(d.point(20, 0), d.point(20, 10)).getIntersections(circle)

    expect(intersections).toHaveLength(0)

    const verticalLine = new LineSegment(d.point(0, -20), d.point(0, 20))
    const circleIntersections = verticalLine.getIntersections(circle)

    expect(circleIntersections).toHaveLength(2)
    expect(circleIntersections.map((intersection) => Math.abs(intersection.point.y.toNumber()))).toEqual([
      expect.closeTo(10),
      expect.closeTo(10),
    ])
  })
})
