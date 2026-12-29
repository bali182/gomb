import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { POSITION_EPSILON } from '../../constants/layout'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { pathSegments } from './pathSegments'

describe('path segment intersections', () => {
  it('intersects crossing lines', () => {
    const first = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 10) })
    const second = d.linePathSegment({ start: d.point(0, 10), end: d.point(10, 0) })

    const intersections = pathSegments.intersections(first, second)

    expect(intersections).toHaveLength(1)
    expect(intersections[0].firstProgress.toNumber()).toBeCloseTo(0.5, 10)
    expect(intersections[0].secondProgress.toNumber()).toBeCloseTo(0.5, 10)
    t.expectPoint(intersections[0].point, { x: 5, y: 5 })
  })

  it('returns no points for parallel and collinear overlapping lines', () => {
    const first = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })
    const parallel = d.linePathSegment({ start: d.point(0, 1), end: d.point(10, 1) })
    const overlapping = d.linePathSegment({ start: d.point(5, 0), end: d.point(15, 0) })

    expect(pathSegments.intersections(first, parallel)).toEqual([])
    expect(pathSegments.intersections(first, overlapping)).toEqual([])
  })

  it('intersects a line and an arc at two points and keeps progress consistent', () => {
    const line = d.linePathSegment({ start: d.point(-10, 0), end: d.point(10, 0) })
    const arc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: Math.PI,
    })

    const intersections = pathSegments.intersections(line, arc)

    expect(intersections).toHaveLength(2)
    const points = intersections
      .map((intersection) => intersection.point.x.toNumber())
      .sort((first, second) => first - second)
    expect(points[0]).toBeCloseTo(-5, 10)
    expect(points[1]).toBeCloseTo(5, 10)
    for (const intersection of intersections) {
      t.expectPoint(pathSegments.pointAt(line, intersection.firstProgress), {
        x: intersection.point.x.toNumber(),
        y: intersection.point.y.toNumber(),
      })
      t.expectPoint(pathSegments.pointAt(arc, intersection.secondProgress), {
        x: intersection.point.x.toNumber(),
        y: intersection.point.y.toNumber(),
      })
    }
  })

  it('keeps the first and second progresses when line and arc operands are swapped', () => {
    const line = d.linePathSegment({ start: d.point(-10, 0), end: d.point(10, 0) })
    const arc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: Math.PI,
    })
    const forward = pathSegments.intersections(line, arc)
    const swapped = pathSegments.intersections(arc, line)

    expect(swapped).toHaveLength(forward.length)
    for (const intersection of forward) {
      const corresponding = swapped.find((candidate) => candidate.point.x.isEqualTo(intersection.point.x))
      expect(corresponding?.firstProgress.isEqualTo(intersection.secondProgress)).toBe(true)
      expect(corresponding?.secondProgress.isEqualTo(intersection.firstProgress)).toBe(true)
    }
  })

  it('intersects a tangent line and an arc and rejects a line that misses', () => {
    const arc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: Math.PI,
    })
    const tangent = d.linePathSegment({ start: d.point(-10, 5), end: d.point(10, 5) })
    const missing = d.linePathSegment({ start: d.point(-10, 6), end: d.point(10, 6) })

    const intersections = pathSegments.intersections(tangent, arc)

    expect(intersections).toHaveLength(1)
    t.expectPoint(intersections[0].point, { x: 0, y: 5 })
    expect(pathSegments.intersections(missing, arc)).toEqual([])
  })

  it('intersects arcs at both circle crossings', () => {
    const offset = 5 * Math.SQRT1_2
    const first = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(-offset, -offset),
      sweepAngle: (3 * Math.PI) / 2,
    })
    const second = pathSegments.arc.fromCenter({
      center: d.point(6, 0),
      radius: 5,
      start: d.point(6 - offset, -offset),
      sweepAngle: (3 * Math.PI) / 2,
    })

    const intersections = pathSegments.intersections(first, second)

    expect(intersections).toHaveLength(2)
    const points = intersections.map((intersection) => ({
      x: intersection.point.x.toNumber(),
      y: intersection.point.y.toNumber(),
    }))
    expect(points).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ x: expect.closeTo(3, 9), y: expect.closeTo(4, 9) }),
        expect.objectContaining({ x: expect.closeTo(3, 9), y: expect.closeTo(-4, 9) }),
      ]),
    )
  })

  it('intersects arcs at one point when only one crossing lies on both arcs', () => {
    const first = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: Math.PI,
    })
    const second = pathSegments.arc.fromCenter({
      center: d.point(6, 0),
      radius: 5,
      start: d.point(11, 0),
      sweepAngle: Math.PI,
    })

    const intersections = pathSegments.intersections(first, second)

    expect(intersections).toHaveLength(1)
    t.expectPoint(intersections[0].point, { x: 3, y: 4 })
  })

  it('returns no arc intersections when the circles are separate', () => {
    const first = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: Math.PI,
    })
    const second = pathSegments.arc.fromCenter({
      center: d.point(20, 0),
      radius: 5,
      start: d.point(25, 0),
      sweepAngle: Math.PI,
    })

    expect(pathSegments.intersections(first, second)).toEqual([])
  })
})

describe('path segment splitting', () => {
  it('sorts, deduplicates, and ignores progresses outside the segment', () => {
    const segment = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })

    const pieces = pathSegments.split(segment, [
      new BigNumber(0.7),
      new BigNumber(0.2),
      new BigNumber(0.2),
      new BigNumber(0.5),
      new BigNumber(0),
      new BigNumber(1),
      new BigNumber(-1),
      new BigNumber(2),
    ])

    expect(pieces).toHaveLength(4)
    t.expectPoint(pieces[0].start, { x: 0, y: 0 })
    t.expectPoint(pieces[0].end, { x: 2, y: 0 })
    t.expectPoint(pieces[1].end, { x: 5, y: 0 })
    t.expectPoint(pieces[2].end, { x: 7, y: 0 })
    t.expectPoint(pieces[3].end, { x: 10, y: 0 })
  })

  it('returns the whole segment when there are no interior progresses', () => {
    const segment = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })

    const pieces = pathSegments.split(segment, [])

    expect(pieces).toHaveLength(1)
    t.expectPoint(pieces[0].start, { x: 0, y: 0 })
    t.expectPoint(pieces[0].end, { x: 10, y: 0 })
  })

  it('splits arc angle and sweep and keeps the arc geometry', () => {
    const segment = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: Math.PI,
    })

    const pieces = pathSegments.split(segment, [new BigNumber(0.25), new BigNumber(0.75)])

    expect(pieces).toHaveLength(3)
    expect(pieces[0].type).toBe('arc-path-segment')
    if (pieces[0].type === 'arc-path-segment') {
      expect(pieces[0].startAngle).toBeCloseTo(0, 10)
      expect(pieces[0].sweepAngle).toBeCloseTo(Math.PI / 4, 10)
    }
    if (pieces[1].type === 'arc-path-segment') {
      expect(pieces[1].startAngle).toBeCloseTo(Math.PI / 4, 10)
      expect(pieces[1].sweepAngle).toBeCloseTo(Math.PI / 2, 10)
    }
    if (pieces[2].type === 'arc-path-segment') {
      expect(pieces[2].startAngle).toBeCloseTo((3 * Math.PI) / 4, 10)
      expect(pieces[2].sweepAngle).toBeCloseTo(Math.PI / 4, 10)
    }
    t.expectPoint(pieces[0].start, { x: 10, y: 0 })
    t.expectPoint(pieces[1].start, { x: Math.cos(Math.PI / 4) * 10, y: Math.sin(Math.PI / 4) * 10 })
    t.expectPoint(pieces[2].start, { x: Math.cos((3 * Math.PI) / 4) * 10, y: Math.sin((3 * Math.PI) / 4) * 10 })
    t.expectPoint(pieces[2].end, { x: -10, y: 0 })
  })

  it('creates line and arc subsegments', () => {
    const line = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })
    const arc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: Math.PI / 2,
    })

    const linePart = pathSegments.subSegment(line, new BigNumber(0.2), new BigNumber(0.8))
    const arcPart = pathSegments.subSegment(arc, new BigNumber(0.25), new BigNumber(0.75))

    expect(linePart.type).toBe('line-path-segment')
    t.expectPoint(linePart.start, { x: 2, y: 0 })
    t.expectPoint(linePart.end, { x: 8, y: 0 })
    expect(arcPart.type).toBe('arc-path-segment')
    if (arcPart.type === 'arc-path-segment') {
      expect(arcPart.startAngle).toBeCloseTo(Math.PI / 8, 10)
      expect(arcPart.sweepAngle).toBeCloseTo(Math.PI / 4, 10)
      expect(arcPart.reversed).toBe(false)
    }
    t.expectPoint(arcPart.start, {
      x: Math.cos(Math.PI / 8) * 10,
      y: Math.sin(Math.PI / 8) * 10,
    })
    t.expectPoint(arcPart.end, {
      x: Math.cos((3 * Math.PI) / 8) * 10,
      y: Math.sin((3 * Math.PI) / 8) * 10,
    })
  })

  it('allows a reversed subsegment range and a full range', () => {
    const arc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: Math.PI / 2,
    })

    const reversed = pathSegments.subSegment(arc, new BigNumber(0.75), new BigNumber(0.25))
    const full = pathSegments.subSegment(arc, new BigNumber(0), new BigNumber(1))

    expect(reversed.type).toBe('arc-path-segment')
    if (reversed.type === 'arc-path-segment') {
      expect(reversed.startAngle).toBeCloseTo((3 * Math.PI) / 8, 10)
      expect(reversed.sweepAngle).toBeCloseTo(-Math.PI / 4, 10)
    }
    t.expectPoint(full.start, { x: arc.start.x.toNumber(), y: arc.start.y.toNumber() })
    t.expectPoint(full.end, { x: arc.end.x.toNumber(), y: arc.end.y.toNumber() })
  })
})

describe('path segment points, tangents, and lengths', () => {
  it('interpolates line points and evaluates arcs in both directions', () => {
    const line = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 20) })
    const positiveArc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: Math.PI / 2,
    })
    const negativeArc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: -Math.PI / 2,
    })

    t.expectPoint(pathSegments.pointAt(line, new BigNumber(0.25)), { x: 2.5, y: 5 })
    t.expectPoint(pathSegments.midPoint(line), { x: 5, y: 10 })
    t.expectPoint(pathSegments.pointAt(positiveArc, new BigNumber(0.5)), {
      x: Math.cos(Math.PI / 4) * 10,
      y: Math.sin(Math.PI / 4) * 10,
    })
    t.expectPoint(pathSegments.midPoint(negativeArc), {
      x: Math.cos(-Math.PI / 4) * 10,
      y: Math.sin(-Math.PI / 4) * 10,
    })
  })

  it('returns the line direction and the arc tangent for the sweep direction', () => {
    const line = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 20) })
    const positiveArc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: Math.PI / 2,
    })
    const negativeArc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: -Math.PI / 2,
    })

    t.expectPoint(pathSegments.tangentAt(line, pathSegments.midPoint(line)), { x: 10, y: 20 })
    t.expectPoint(pathSegments.tangentAt(positiveArc, positiveArc.start), { x: 0, y: 10 })
    t.expectPoint(pathSegments.tangentAt(negativeArc, negativeArc.start), { x: 0, y: -10 })
  })

  it('measures line and arc lengths', () => {
    const line = d.linePathSegment({ start: d.point(0, 0), end: d.point(3, 4) })
    const arc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: (-3 * Math.PI) / 2,
    })

    expect(pathSegments.length(line).toNumber()).toBeCloseTo(5, 10)
    expect(pathSegments.length(arc).toNumber()).toBeCloseTo(5 * 1.5 * Math.PI, 10)
  })
})

describe('path segment containment', () => {
  it('contains line points within the segment and rejects off-line points', () => {
    const segment = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 10) })

    expect(pathSegments.containsPoint(segment, d.point(5, 5))).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(0, 0))).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(10, 10))).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(5, 6))).toBe(false)
    expect(pathSegments.containsPoint(segment, d.point(-1, -1))).toBe(false)
    expect(pathSegments.containsPoint(segment, d.point(11, 11))).toBe(false)
  })

  it('contains arc points within the sweep and respects radial tolerance', () => {
    const segment = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: Math.PI,
    })
    const epsilon = new BigNumber(POSITION_EPSILON)
    const acceptedRadius = segment.radius.plus(epsilon.dividedBy(2))
    const rejectedRadius = segment.radius.plus(epsilon.times(2))

    expect(pathSegments.containsPoint(segment, d.point(0, 5))).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(5, 0))).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(-5, 0))).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(0, -5))).toBe(false)
    expect(pathSegments.containsPoint(segment, d.point(0, 3))).toBe(false)
    expect(
      pathSegments.containsPoint(segment, {
        x: acceptedRadius.times(Math.cos(Math.PI / 4)),
        y: acceptedRadius.times(Math.sin(Math.PI / 4)),
      }),
    ).toBe(true)
    expect(
      pathSegments.containsPoint(segment, {
        x: rejectedRadius.times(Math.cos(Math.PI / 4)),
        y: rejectedRadius.times(Math.sin(Math.PI / 4)),
      }),
    ).toBe(false)
  })

  it('contains points on a negative-sweep arc', () => {
    const segment = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 5,
      start: d.point(5, 0),
      sweepAngle: -Math.PI / 2,
    })

    expect(
      pathSegments.containsPoint(segment, {
        x: new BigNumber(5).times(Math.cos(-Math.PI / 4)),
        y: new BigNumber(5).times(Math.sin(-Math.PI / 4)),
      }),
    ).toBe(true)
    expect(pathSegments.containsPoint(segment, d.point(0, 5))).toBe(false)
  })
})

describe('line segment overlap', () => {
  it('recognizes overlapping collinear lines in either direction', () => {
    const first = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })
    const overlapping = d.linePathSegment({ start: d.point(5, 0), end: d.point(15, 0) })
    const reversed = d.linePathSegment({ start: d.point(8, 0), end: d.point(2, 0) })

    expect(pathSegments.linesOverlap(first, overlapping)).toBe(true)
    expect(pathSegments.linesOverlap(overlapping, first)).toBe(true)
    expect(pathSegments.linesOverlap(first, reversed)).toBe(true)
  })

  it('rejects lines that only touch, are parallel, or are degenerate', () => {
    const first = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })
    const touching = d.linePathSegment({ start: d.point(10, 0), end: d.point(20, 0) })
    const parallel = d.linePathSegment({ start: d.point(0, 1), end: d.point(10, 1) })
    const crossing = d.linePathSegment({ start: d.point(0, -1), end: d.point(10, 1) })
    const zeroLength = d.linePathSegment({ start: d.point(5, 0), end: d.point(5, 0) })

    expect(pathSegments.linesOverlap(first, touching)).toBe(false)
    expect(pathSegments.linesOverlap(first, parallel)).toBe(false)
    expect(pathSegments.linesOverlap(first, crossing)).toBe(false)
    expect(pathSegments.linesOverlap(first, zeroLength)).toBe(false)
  })

  it('recognizes overlapping vertical lines', () => {
    const first = d.linePathSegment({ start: d.point(0, 0), end: d.point(0, 10) })
    const second = d.linePathSegment({ start: d.point(0, 5), end: d.point(0, 15) })

    expect(pathSegments.linesOverlap(first, second)).toBe(true)
  })
})

describe('path arc construction', () => {
  describe('fromCenter', () => {
    it('derives the end point and fields for a positive quarter turn', () => {
      const center = d.point(10, 20)
      const start = d.point(15, 20)

      const arc = pathSegments.arc.fromCenter({
        center,
        radius: 5,
        start,
        sweepAngle: Math.PI / 2,
      })

      expect(arc.type).toBe('arc-path-segment')
      t.expectPoint(arc.start, { x: 15, y: 20 })
      t.expectPoint(arc.end, { x: 10, y: 25 })
      t.expectPoint(arc.center, { x: 10, y: 20 })
      expect(arc.radius.eq(5)).toBe(true)
      expect(arc.startAngle).toBeCloseTo(0, 10)
      expect(arc.sweepAngle).toBe(Math.PI / 2)
      expect(arc.reversed).toBe(false)
    })

    it('derives the end point and direction for a negative sweep', () => {
      const arc = pathSegments.arc.fromCenter({
        center: d.point(0, 0),
        radius: 5,
        start: d.point(5, 0),
        sweepAngle: -Math.PI / 2,
      })

      t.expectPoint(arc.end, { x: 0, y: -5 })
      expect(arc.startAngle).toBeCloseTo(0, 10)
      expect(arc.sweepAngle).toBe(-Math.PI / 2)
      expect(arc.reversed).toBe(true)
    })

    it('allows a large sweep while preserving its direction', () => {
      const arc = pathSegments.arc.fromCenter({
        center: d.point(0, 0),
        radius: 5,
        start: d.point(5, 0),
        sweepAngle: (3 * Math.PI) / 2,
      })

      t.expectPoint(arc.end, { x: 0, y: -5 })
      expect(arc.sweepAngle).toBeCloseTo((3 * Math.PI) / 2, 10)
      expect(arc.reversed).toBe(false)
    })

    it('derives an arbitrary sweep from the supplied start point', () => {
      const arc = pathSegments.arc.fromCenter({
        center: d.point(1, 2),
        radius: new BigNumber(10),
        start: d.point(11, 2),
        sweepAngle: Math.PI / 3,
      })

      t.expectPoint(arc.start, { x: 11, y: 2 })
      t.expectPoint(arc.end, { x: 6, y: 2 + 5 * Math.sqrt(3) })
      expect(arc.radius.eq(10)).toBe(true)
      expect(arc.reversed).toBe(false)
    })
  })

  describe('fromEndpoints', () => {
    it('builds the positive small arc through the two endpoints', () => {
      const start = d.point(5, 0)
      const end = d.point(0, 5)

      const arc = pathSegments.arc.fromEndpoints({ start, end, radius: 5, reversed: false })

      expect(arc.type).toBe('arc-path-segment')
      t.expectPoint(arc.start, { x: 5, y: 0 })
      t.expectPoint(arc.end, { x: 0, y: 5 })
      t.expectPoint(arc.center, { x: 0, y: 0 })
      expect(arc.radius.eq(5)).toBe(true)
      expect(arc.startAngle).toBeCloseTo(0, 10)
      expect(arc.sweepAngle).toBeCloseTo(Math.PI / 2, 10)
      expect(arc.reversed).toBe(false)
    })

    it('builds the negative small arc through the two endpoints', () => {
      const arc = pathSegments.arc.fromEndpoints({
        start: d.point(5, 0),
        end: d.point(0, -5),
        radius: 5,
        reversed: true,
      })

      t.expectPoint(arc.center, { x: 0, y: 0 })
      expect(arc.startAngle).toBeCloseTo(0, 10)
      expect(arc.sweepAngle).toBeCloseTo(-Math.PI / 2, 10)
      expect(arc.reversed).toBe(true)
    })

    it('chooses the small arc for a chord shorter than the diameter', () => {
      const positive = pathSegments.arc.fromEndpoints({
        start: d.point(0, 0),
        end: d.point(6, 0),
        radius: 5,
        reversed: false,
      })
      const negative = pathSegments.arc.fromEndpoints({
        start: d.point(0, 0),
        end: d.point(6, 0),
        radius: 5,
        reversed: true,
      })

      t.expectPoint(positive.center, { x: 3, y: 4 })
      expect(positive.sweepAngle).toBeGreaterThan(0)
      expect(positive.sweepAngle).toBeLessThan(Math.PI)
      t.expectPoint(negative.center, { x: 3, y: -4 })
      expect(negative.sweepAngle).toBeLessThan(0)
      expect(negative.sweepAngle).toBeGreaterThan(-Math.PI)
    })

    it('builds a semicircle when the chord equals the diameter', () => {
      const arc = pathSegments.arc.fromEndpoints({
        start: d.point(5, 0),
        end: d.point(-5, 0),
        radius: 5,
        reversed: false,
      })

      t.expectPoint(arc.center, { x: 0, y: 0 })
      expect(arc.startAngle).toBeCloseTo(0, 10)
      expect(arc.sweepAngle).toBeCloseTo(Math.PI, 10)
      expect(arc.reversed).toBe(false)
    })

    it('rejects identical endpoints', () => {
      expect(() =>
        pathSegments.arc.fromEndpoints({
          start: d.point(1, 2),
          end: d.point(1, 2),
          radius: 5,
          reversed: false,
        }),
      ).toThrow('Arc start and end points must differ')
    })

    it('rejects a radius too small for the chord', () => {
      expect(() =>
        pathSegments.arc.fromEndpoints({
          start: d.point(0, 0),
          end: d.point(10, 0),
          radius: 4,
          reversed: false,
        }),
      ).toThrow('Arc radius is too small for its endpoints')
    })
  })
})
