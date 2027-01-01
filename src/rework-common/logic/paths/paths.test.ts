import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import type { PointSchema } from '../../schemas/geometry'
import type { SolidPathSchema } from '../../schemas/paths'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { narrowers } from '../../utils/narrowers'
import { booleanEngine } from './booleanEngine'
import { pathSegments } from './pathSegments'
import { paths } from './paths'
import { rectPath } from './rectPath'

const rectanglePath = (x: number, y: number, width: number, height: number, radius = 0): SolidPathSchema => {
  return rectPath(
    d.rect({ x, y, width, height }),
    d.cornerRadius({ topLeft: radius, topRight: radius, bottomLeft: radius, bottomRight: radius }),
  )
}

const reflectedPoint = (point: PointSchema, axisX: BigNumber): PointSchema => {
  return { x: axisX.times(2).minus(point.x), y: point.y }
}

describe('horizontal path reflection', () => {
  it('reflects every line and arc field around the axis', () => {
    const source = rectPath(
      d.rect({ x: 20, y: 30, width: 80, height: 60 }),
      d.cornerRadius({ topLeft: 5, topRight: 10, bottomLeft: 15, bottomRight: 20 }),
    )
    const axisX = new BigNumber(60)

    const reflected = paths.reflectHorizontally(source, axisX)

    expect(reflected.segments).toHaveLength(source.segments.length)
    source.segments.forEach((segment, index) => {
      const mirrored = reflected.segments[index]
      expect(mirrored.type).toBe(segment.type)
      if (narrowers.is.linePathSegment(segment) && narrowers.is.linePathSegment(mirrored)) {
        t.expectPoint(mirrored.start, {
          x: axisX.times(2).minus(segment.start.x).toNumber(),
          y: segment.start.y.toNumber(),
        })
        t.expectPoint(mirrored.end, {
          x: axisX.times(2).minus(segment.end.x).toNumber(),
          y: segment.end.y.toNumber(),
        })
      }
      if (narrowers.is.arcPathSegment(segment) && narrowers.is.arcPathSegment(mirrored)) {
        const center = reflectedPoint(segment.center, axisX)
        const start = reflectedPoint(segment.start, axisX)
        t.expectPoint(mirrored.start, { x: start.x.toNumber(), y: start.y.toNumber() })
        t.expectPoint(mirrored.end, {
          x: axisX.times(2).minus(segment.end.x).toNumber(),
          y: segment.end.y.toNumber(),
        })
        t.expectPoint(mirrored.center, { x: center.x.toNumber(), y: center.y.toNumber() })
        expect(mirrored.radius.isEqualTo(segment.radius)).toBe(true)
        expect(mirrored.reversed).toBe(!segment.reversed)
        expect(mirrored.sweepAngle).toBeCloseTo(-segment.sweepAngle, 10)
        expect(mirrored.startAngle).toBeCloseTo(
          Math.atan2(start.y.minus(center.y).toNumber(), start.x.minus(center.x).toNumber()),
          10,
        )
      }
    })
  })

  it('returns the original geometry after two reflections', () => {
    const source = rectanglePath(20, 30, 80, 60, 10)
    const axisX = new BigNumber(60)

    const reflected = paths.reflectHorizontally(paths.reflectHorizontally(source, axisX), axisX)

    reflected.segments.forEach((segment, index) => {
      const original = source.segments[index]
      expect(segment.type).toBe(original.type)
      t.expectPoint(segment.start, { x: original.start.x.toNumber(), y: original.start.y.toNumber() })
      t.expectPoint(segment.end, { x: original.end.x.toNumber(), y: original.end.y.toNumber() })
      if (narrowers.is.arcPathSegment(original) && narrowers.is.arcPathSegment(segment)) {
        t.expectPoint(segment.center, { x: original.center.x.toNumber(), y: original.center.y.toNumber() })
        expect(segment.startAngle).toBeCloseTo(original.startAngle, 10)
        expect(segment.sweepAngle).toBeCloseTo(original.sweepAngle, 10)
        expect(segment.reversed).toBe(original.reversed)
      }
    })
  })

  it('preserves rounded contour membership for reflected points', () => {
    const source = rectPath(
      d.rect({ x: 20, y: 30, width: 80, height: 60 }),
      d.cornerRadius({ topLeft: 5, topRight: 10, bottomLeft: 15, bottomRight: 20 }),
    )
    const axisX = new BigNumber(70)
    const reflected = paths.reflectHorizontally(source, axisX)

    for (const [x, y] of [
      [21, 31],
      [24, 34],
      [60, 60],
      [95, 85],
      [110, 60],
    ]) {
      const point = d.point(x, y)
      const reflectedProbe = d.point(140 - x, y)
      expect(booleanEngine.contains(reflected, reflectedProbe)).toBe(booleanEngine.contains(source, point))
    }
  })

  it('reflects cutout holes and preserves the path variants', () => {
    const outer = rectanglePath(-10, -10, 20, 20)
    const hole = rectanglePath(-5, -5, 10, 10)
    const source = d.cutoutPath({ segments: outer.segments, holes: [d.solidPath({ segments: hole.segments })] })
    const axisX = new BigNumber(5)

    const reflected = paths.reflectHorizontally(source, axisX)

    expect(reflected.type).toBe('cutout-path')
    if (reflected.type === 'cutout-path') {
      expect(reflected.holes).toHaveLength(1)
      const reflectedHoleStart = reflected.holes[0].segments[0].start
      expect(reflectedHoleStart.x.toNumber()).toBeCloseTo(10 - hole.segments[0].start.x.toNumber(), 10)
      t.expectPoint(reflected.segments[0].start, { x: 20, y: -10 })
    }
    const open = d.openPath({
      segments: [d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })],
    })
    const reflectedOpen = paths.reflectHorizontally(open, axisX)
    expect(reflectedOpen.type).toBe('open-path')
  })

  it('handles empty paths of every variant', () => {
    const axisX = new BigNumber(50)

    expect(paths.reflectHorizontally(d.openPath(), axisX)).toEqual(d.openPath())
    expect(paths.reflectHorizontally(d.solidPath(), axisX)).toEqual(d.solidPath())
    expect(paths.reflectHorizontally(d.cutoutPath(), axisX)).toEqual(d.cutoutPath())
  })
})

describe('path translation', () => {
  it('translates line and arc geometry without changing arc angles or radius', () => {
    const line = d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })
    const arc = pathSegments.arc.fromCenter({
      center: d.point(10, 10),
      radius: 10,
      start: d.point(10, 0),
      sweepAngle: Math.PI / 2,
    })
    const source = d.openPath({ segments: [line, arc] })
    const translation = d.point(5, -3)

    const translated = paths.translate(source, translation)

    expect(translated.type).toBe('open-path')
    const translatedLine = translated.segments[0]
    const translatedArc = translated.segments[1]
    expect(translatedLine.type).toBe('line-path-segment')
    t.expectPoint(translatedLine.start, { x: 5, y: -3 })
    t.expectPoint(translatedLine.end, { x: 15, y: -3 })
    expect(translatedArc.type).toBe('arc-path-segment')
    if (narrowers.is.arcPathSegment(translatedArc)) {
      t.expectPoint(translatedArc.start, { x: 15, y: -3 })
      t.expectPoint(translatedArc.end, { x: 25, y: 7 })
      t.expectPoint(translatedArc.center, { x: 15, y: 7 })
      expect(translatedArc.radius.isEqualTo(arc.radius)).toBe(true)
      expect(translatedArc.startAngle).toBeCloseTo(arc.startAngle, 10)
      expect(translatedArc.sweepAngle).toBeCloseTo(arc.sweepAngle, 10)
      expect(translatedArc.reversed).toBe(arc.reversed)
    }
  })

  it('translates every segment of a cutout path', () => {
    const outer = rectanglePath(0, 0, 20, 20)
    const hole = rectanglePath(5, 5, 10, 10)
    const source = d.cutoutPath({ segments: outer.segments, holes: [d.solidPath({ segments: hole.segments })] })

    const translated = paths.translate(source, d.point(7, 11))

    expect(translated.type).toBe('cutout-path')
    if (translated.type === 'cutout-path') {
      t.expectPoint(translated.segments[0].start, { x: 7, y: 11 })
      t.expectPoint(translated.holes[0].segments[0].start, { x: 12, y: 16 })
    }
    t.expectPoint(source.segments[0].start, { x: 0, y: 0 })
    t.expectPoint(source.holes[0].segments[0].start, { x: 5, y: 5 })
  })

  it('preserves solid and open variants and handles empty paths', () => {
    const solid = rectanglePath(0, 0, 10, 10)
    const translatedSolid = paths.translate(solid, d.point(1, 2))
    expect(translatedSolid.type).toBe('solid-path')
    t.expectPoint(translatedSolid.segments[0].start, { x: 1, y: 2 })
    expect(paths.translate(d.openPath(), d.point(1, 2))).toEqual(d.openPath())
  })
})

it('keeps the rectangle input unchanged while translating', () => {
  const source = rectPath(d.rect({ width: 10, height: 10 }), d.cornerRadius())
  const before = source.segments.map((segment) => segment.start.x.toNumber())

  paths.translate(source, d.point(3, 4))

  expect(source.segments.map((segment) => segment.start.x.toNumber())).toEqual(before)
})
