import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { d } from '../../testData'
import { t } from '../../testHelpers'
import { pathConstruction } from './pathConstruction'

describe('path arc construction', () => {
  describe('fromCenter', () => {
    it('derives the end point and fields for a positive quarter turn', () => {
      const center = d.point(10, 20)
      const start = d.point(15, 20)

      const arc = pathConstruction.arc.fromCenter({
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
      const arc = pathConstruction.arc.fromCenter({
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
      const arc = pathConstruction.arc.fromCenter({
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
      const arc = pathConstruction.arc.fromCenter({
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

      const arc = pathConstruction.arc.fromEndpoints({ start, end, radius: 5, reversed: false })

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
      const arc = pathConstruction.arc.fromEndpoints({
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
      const positive = pathConstruction.arc.fromEndpoints({
        start: d.point(0, 0),
        end: d.point(6, 0),
        radius: 5,
        reversed: false,
      })
      const negative = pathConstruction.arc.fromEndpoints({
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
      const arc = pathConstruction.arc.fromEndpoints({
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
        pathConstruction.arc.fromEndpoints({
          start: d.point(1, 2),
          end: d.point(1, 2),
          radius: 5,
          reversed: false,
        }),
      ).toThrow('Arc start and end points must differ')
    })

    it('rejects a radius too small for the chord', () => {
      expect(() =>
        pathConstruction.arc.fromEndpoints({
          start: d.point(0, 0),
          end: d.point(10, 0),
          radius: 4,
          reversed: false,
        }),
      ).toThrow('Arc radius is too small for its endpoints')
    })
  })
})
