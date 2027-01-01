import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { EPSILON } from '../../constants/layout'
import type { BooleanEngineSchema } from '../../schemas/booleanEngine'
import type { PointSchema } from '../../schemas/geometry'
import type { PathSegmentSchema } from '../../schemas/pathSegments'
import type { ClosedPathSchema, CutoutPathSchema, SolidPathSchema } from '../../schemas/paths'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { narrowers } from '../../utils/narrowers'
import { engine as flatten } from './flatten-engine'
import { engine as internal } from './internal-engine'
import { pathSegments } from './pathSegments'
import { rectPath } from './rectPath'

type BooleanPathsAdapterCase = {
  name: string
  engine: BooleanEngineSchema
}

const adapters: readonly BooleanPathsAdapterCase[] = [
  { name: 'flatten', engine: flatten },
  { name: 'own', engine: internal },
]

type NearContactCase = {
  radius: number
  gap: number
  orientation: 'horizontal' | 'vertical'
  position: number
}

const nearbyHoleGaps: readonly number[] = [
  -0.0001, -0.000011, -0.000009, -0.000001, 0, 0.000001, 0.000005, 0.000009, 0.000011, 0.0001,
]

const nearbyBoundaryCases = (['horizontal', 'vertical'] as const).flatMap((orientation) => {
  return nearbyHoleGaps.map((gap) => ({ orientation, gap }))
})

const roundedNearContactCases = (['horizontal', 'vertical'] as const).flatMap((orientation) => {
  return [10, 20].map((position) => ({ orientation, position }))
})

const nearContactCases: NearContactCase[] = []
for (const radius of [0, 5, 10]) {
  for (const gap of [
    -0.0001, -0.000011, -0.000009, -0.000001, -0.0000001, 0, 0.0000001, 0.000001, 0.000009, 0.000011, 0.0001,
  ]) {
    for (const orientation of ['horizontal', 'vertical'] as const) {
      for (const position of [0, 10, 20]) {
        nearContactCases.push({ radius, gap, orientation, position })
      }
    }
  }
}

const rectangle = (x: number, y: number, width: number, height: number, radius = 0): SolidPathSchema => {
  return rectPath(
    d.rect({ x, y, width, height }),
    d.cornerRadius({ topLeft: radius, topRight: radius, bottomLeft: radius, bottomRight: radius }),
  )
}

const frame = (x: number, y: number, size: number, inset: number): CutoutPathSchema => {
  const outer = rectangle(x, y, size, size)
  const hole = rectangle(x + inset, y + inset, size - 2 * inset, size - 2 * inset)
  return d.cutoutPath({ segments: outer.segments, holes: [hole] })
}

const circle = (radius: number): SolidPathSchema => {
  const start = d.point(radius, 0)
  const first = pathSegments.arc.fromCenter({
    center: d.point(0, 0),
    radius,
    start,
    sweepAngle: Math.PI,
  })
  const second = pathSegments.arc.fromCenter({
    center: d.point(0, 0),
    radius,
    start: first.end,
    sweepAngle: Math.PI,
  })
  return d.solidPath({ segments: [first, second] })
}

const getClosedLineSegments = (points: readonly PointSchema[]): PathSegmentSchema[] => {
  return points.flatMap((point, index) => {
    const end = points[(index + 1) % points.length]
    if (point.x.isEqualTo(end.x) && point.y.isEqualTo(end.y)) {
      return []
    }
    return [{ type: 'line-path-segment' as const, start: point, end }]
  })
}

const polygon = (points: readonly (readonly [number, number])[]): SolidPathSchema => {
  return d.solidPath({ segments: getClosedLineSegments(points.map(([x, y]) => d.point(x, y))) })
}

const getSegments = (pathsToInspect: readonly ClosedPathSchema[]): PathSegmentSchema[] => {
  return pathsToInspect.flatMap((path): PathSegmentSchema[] => {
    if (narrowers.is.cutoutPath(path)) {
      return [path.segments, ...path.holes.map((hole) => hole.segments)].flat()
    }
    return path.segments
  })
}

const getSegmentsArea = (segments: readonly PathSegmentSchema[]): number => {
  return segments.reduce((area, segment) => {
    if (narrowers.is.linePathSegment(segment)) {
      return area + segment.start.x.times(segment.end.y).minus(segment.end.x.times(segment.start.y)).toNumber() / 2
    }
    return (
      area +
      (segment.center.x
        .times(segment.end.y.minus(segment.start.y))
        .minus(segment.center.y.times(segment.end.x.minus(segment.start.x)))
        .toNumber() +
        segment.radius.pow(2).toNumber() * segment.sweepAngle) /
        2
    )
  }, 0)
}

const getClosedPathArea = (path: ClosedPathSchema): number => {
  const outlineArea = Math.abs(getSegmentsArea(path.segments))
  if (narrowers.is.solidPath(path)) {
    return outlineArea
  }
  return outlineArea - path.holes.reduce((area, hole) => area + Math.abs(getSegmentsArea(hole.segments)), 0)
}

const getClosedPathsArea = (pathsToInspect: readonly ClosedPathSchema[]): number => {
  return pathsToInspect.reduce((area, path) => area + getClosedPathArea(path), 0)
}

describe.each(adapters)('$name boolean paths adapter', ({ engine }) => {
  it('unites overlapping rectangles and keeps disconnected islands', () => {
    const overlapping = engine.union([rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10)])

    expect(overlapping).toHaveLength(1)
    expect(overlapping[0].type).toBe('solid-path')
    expect(getClosedPathsArea(overlapping)).toBeCloseTo(150, 8)

    const result = engine.union([rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10), rectangle(30, 0, 10, 10)])

    expect(result).toHaveLength(2)
    expect(getClosedPathsArea(result)).toBeCloseTo(250, 8)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(7, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(20, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(35, 5))).toBe(true)
  })

  it('unites overlapping frames and cleans their bridge artifacts', () => {
    const result = engine.union([frame(0, 0, 10, 2), frame(5, 0, 10, 2)])
    const first = result[0]

    expect(result).toHaveLength(1)
    if (!narrowers.is.cutoutPath(first)) {
      throw new Error('Expected a cutout path')
    }
    expect(first.holes).toHaveLength(3)
    expect(getClosedPathsArea(result)).toBeCloseTo(108, 8)
    expect(
      first.holes.map((hole) => Math.abs(getSegmentsArea(hole.segments))).sort((area, other) => area - other),
    ).toEqual([expect.closeTo(6, 8), expect.closeTo(18, 8), expect.closeTo(18, 8)])
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(6, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(9, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(3, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(12, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(14, 5))).toBe(true)
  })

  it('subtracts a bar through a frame and produces two solid pieces', () => {
    const result = engine.subtract(frame(0, 0, 10, 2), rectangle(4, -1, 2, 12))

    expect(result).toHaveLength(2)
    for (const path of result) {
      expect(path.type).toBe('solid-path')
      expect(getClosedPathArea(path)).toBeCloseTo(28, 8)
    }
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(1, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(3, 9))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(3, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(5, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(7, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(7, 9))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(9, 5))).toBe(true)
  })

  it('subtracts overlapping holes without restoring an earlier hole', () => {
    const result = engine.subtract(
      rectangle(0, 0, 10, 10),
      d.combinedPaths({ paths: [rectangle(2, 2, 4, 4), rectangle(4, 4, 4, 4)] }),
    )

    expect(getClosedPathsArea(result)).toBeCloseTo(72, 8)
    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('cutout-path')
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(3, 3))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(5, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(7, 7))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(1, 1))).toBe(true)
  })

  it('handles a hole containing an earlier hole and one opening onto the outside', () => {
    const subject = rectangle(0, 0, 10, 10)
    const first = rectangle(2, 2, 4, 4)

    expect(
      getClosedPathsArea(engine.subtract(subject, d.combinedPaths({ paths: [first, rectangle(1, 1, 6, 6)] }))),
    ).toBeCloseTo(64, 8)
    const opened = engine.subtract(subject, d.combinedPaths({ paths: [first, rectangle(4, -1, 4, 8)] }))
    expect(getClosedPathsArea(opened)).toBeCloseTo(64, 8)
    expect(engine.contains(d.combinedPaths({ paths: opened }), d.point(5, 0.5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: opened }), d.point(3, 3))).toBe(false)
  })

  it('preserves a material island enclosed by several holes including a later cut through it', () => {
    const result = engine.subtract(
      rectangle(0, 0, 100, 100),
      d.combinedPaths({
        paths: [
          rectangle(10, 10, 80, 20),
          rectangle(10, 70, 80, 20),
          rectangle(10, 10, 20, 80),
          rectangle(70, 10, 20, 80),
        ],
      }),
    )

    expect(result).toHaveLength(2)
    expect(result.some(narrowers.is.cutoutPath)).toBe(true)
    expect(result.some(narrowers.is.solidPath)).toBe(true)
    expect(getClosedPathsArea(result)).toBeCloseTo(5200, 8)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(50, 50))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(20, 50))).toBe(false)
    const split = engine.subtract(d.combinedPaths({ paths: result }), rectangle(45, -10, 10, 120))
    expect(getClosedPathsArea(split)).toBeCloseTo(4600, 8)
    expect(engine.contains(d.combinedPaths({ paths: split }), d.point(50, 50))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: split }), d.point(40, 50))).toBe(true)
  })

  it('fills an existing hole during union and keeps holes during intersection', () => {
    const frameResult = engine.subtract(rectangle(0, 0, 10, 10), rectangle(2, 2, 6, 6))
    const filled = engine.union([...frameResult, rectangle(1, 1, 8, 8)])

    expect(getClosedPathsArea(filled)).toBeCloseTo(100, 8)
    expect(engine.contains(d.combinedPaths({ paths: filled }), d.point(5, 5))).toBe(true)

    const clipped = engine.intersect(frameResult[0], rectangle(0, 0, 5, 10))
    expect(getClosedPathsArea(clipped)).toBeCloseTo(32, 8)
    expect(engine.contains(d.combinedPaths({ paths: clipped }), d.point(3, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: clipped }), d.point(1, 5))).toBe(true)
  })

  it('uses the explicit outer and hole roles regardless of segment direction', () => {
    const outer = polygon([
      [0, 0],
      [0, 10],
      [10, 10],
      [10, 0],
    ])
    const hole = polygon([
      [2, 2],
      [2, 8],
      [8, 8],
      [8, 2],
    ])
    const clipped = engine.intersect(
      d.cutoutPath({ segments: outer.segments, holes: [hole] }),
      rectangle(-1, -1, 12, 12),
    )

    expect(getClosedPathsArea(clipped)).toBeCloseTo(64, 8)
    expect(clipped).toHaveLength(1)
    expect(clipped[0].type).toBe('cutout-path')
    expect(engine.contains(d.combinedPaths({ paths: clipped }), d.point(5, 5))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: clipped }), d.point(1, 5))).toBe(true)
  })

  it('round-trips a cutout with multiple holes', () => {
    const subject = d.cutoutPath({
      segments: rectangle(0, 0, 100, 100).segments,
      holes: [rectangle(10, 10, 20, 20), rectangle(60, 60, 20, 20)],
    })
    const result = engine.intersect(subject, rectangle(-10, -10, 120, 120))

    expect(getClosedPathsArea(result)).toBeCloseTo(9200, 8)
    expect(result).toHaveLength(1)
    if (!narrowers.is.cutoutPath(result[0])) {
      throw new Error('Expected a cutout path')
    }
    expect(result[0].holes).toHaveLength(2)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(15, 15))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(65, 65))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(5, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(50, 50))).toBe(true)
  })

  it('keeps a material island inside a hole and a hole inside that island', () => {
    const outerFrame = d.cutoutPath({
      segments: rectangle(0, 0, 100, 100).segments,
      holes: [rectangle(10, 10, 80, 80)],
    })
    const islandFrame = d.cutoutPath({
      segments: rectangle(30, 30, 40, 40).segments,
      holes: [rectangle(45, 45, 10, 10)],
    })
    const result = engine.union([outerFrame, islandFrame])

    expect(result).toHaveLength(2)
    expect(result.every(narrowers.is.cutoutPath)).toBe(true)
    expect(getClosedPathsArea(result)).toBeCloseTo(5100, 8)
    expect(result.map(getClosedPathArea).sort((area, other) => area - other)).toEqual([
      expect.closeTo(1500, 8),
      expect.closeTo(3600, 8),
    ])
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(5, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(20, 50))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(40, 50))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(50, 50))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(50, 60))).toBe(true)
  })

  it('clips disconnected islands independently', () => {
    const islands = engine.union([rectangle(0, 0, 20, 20), rectangle(40, 0, 20, 20)])
    const strip = rectangle(10, -10, 40, 40)

    expect(getClosedPathsArea(engine.intersect(d.combinedPaths({ paths: islands }), strip))).toBeCloseTo(400, 8)
    expect(getClosedPathsArea(engine.subtract(d.combinedPaths({ paths: islands }), strip))).toBeCloseTo(400, 8)
  })

  it('handles empty and identical operands', () => {
    const subject = rectangle(0, 0, 10, 10)

    expect(engine.subtract(subject, subject)).toEqual([])
    expect(engine.intersect(subject, d.solidPath())).toEqual([])
    expect(engine.intersect(d.combinedPaths<ClosedPathSchema>(), subject)).toEqual([])
    expect(engine.union([])).toEqual([])
    expect(getClosedPathsArea(engine.union([subject]))).toBeCloseTo(100, 8)
    expect(getClosedPathsArea(engine.union([subject, subject]))).toBeCloseTo(100, 8)
    expect(getClosedPathsArea(engine.union([d.solidPath(), subject]))).toBeCloseTo(100, 8)
    expect(getClosedPathsArea(engine.subtract(subject, d.solidPath()))).toBeCloseTo(100, 8)
    expect(getClosedPathsArea(engine.subtract(subject, d.combinedPaths<ClosedPathSchema>()))).toBeCloseTo(100, 8)
    expect(getClosedPathsArea(engine.intersect(subject, subject))).toBeCloseTo(100, 8)
  })

  it('supports every combined and single operand combination', () => {
    const firstSingle = rectangle(0, 0, 10, 10)
    const firstCombined = d.combinedPaths({ paths: [firstSingle, rectangle(20, 0, 10, 10)] })
    const removeSingle = rectangle(2, 2, 2, 2)
    const removeCombined = d.combinedPaths({ paths: [removeSingle, rectangle(26, 2, 2, 2)] })

    expect(getClosedPathsArea(engine.subtract(firstSingle, removeSingle))).toBeCloseTo(96, 8)
    expect(getClosedPathsArea(engine.subtract(firstCombined, removeSingle))).toBeCloseTo(196, 8)
    expect(getClosedPathsArea(engine.subtract(firstSingle, removeCombined))).toBeCloseTo(96, 8)
    expect(getClosedPathsArea(engine.subtract(firstCombined, removeCombined))).toBeCloseTo(192, 8)

    const secondSingle = rectangle(5, 0, 10, 10)
    const secondCombined = d.combinedPaths({ paths: [secondSingle, rectangle(25, 0, 10, 10)] })

    expect(getClosedPathsArea(engine.intersect(firstSingle, secondSingle))).toBeCloseTo(50, 8)
    expect(getClosedPathsArea(engine.intersect(firstCombined, secondSingle))).toBeCloseTo(50, 8)
    expect(getClosedPathsArea(engine.intersect(firstSingle, secondCombined))).toBeCloseTo(50, 8)
    expect(getClosedPathsArea(engine.intersect(firstCombined, secondCombined))).toBeCloseTo(100, 8)
  })

  it('subtracts a half-plane from an arc ring and retains the radii', () => {
    const ring = d.cutoutPath({ segments: circle(10).segments, holes: [circle(4)] })
    const result = engine.subtract(ring, rectangle(0, -20, 20, 40))

    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('solid-path')
    expect(getClosedPathsArea(result)).toBeCloseTo((Math.PI * (100 - 16)) / 2, 7)
    const arcs = getSegments(result).filter(narrowers.is.arcPathSegment)
    expect(arcs.some((arc) => Math.abs(arc.radius.toNumber() - 4) < 1e-7)).toBe(true)
    expect(arcs.some((arc) => Math.abs(arc.radius.toNumber() - 10) < 1e-7)).toBe(true)
    expect(
      arcs.every((arc) => {
        const radius = arc.radius.toNumber()
        return Math.abs(radius - 4) < 1e-7 || Math.abs(radius - 10) < 1e-7
      }),
    ).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(-5, 0))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(5, 0))).toBe(false)
  })

  it.each([Math.PI * 1.5, -Math.PI * 1.5])(
    'handles a wide arc with sweep %s through all three operations',
    (sweepAngle) => {
      const start = d.point(10, 0)
      const arc = pathSegments.arc.fromCenter({ center: d.point(0, 0), radius: 10, start, sweepAngle })
      const source = d.solidPath({
        segments: [arc, d.linePathSegment({ start: arc.end, end: start })],
      })
      const expectedArea = (3 * Math.PI * 100) / 4 + 50
      const enclosing = rectangle(-20, -20, 40, 40)

      expect(getClosedPathsArea(engine.union([source, rectangle(20, 20, 2, 2)]))).toBeCloseTo(expectedArea + 4, 7)
      expect(getClosedPathsArea(engine.intersect(source, enclosing))).toBeCloseTo(expectedArea, 7)
      expect(getClosedPathsArea(engine.subtract(enclosing, source))).toBeCloseTo(1600 - expectedArea, 7)
    },
  )

  it.each(nearbyBoundaryCases)(
    'keeps the correct area and material for nearby $orientation hole boundaries at separation $gap mm',
    ({ orientation, gap }) => {
      const subject = rectangle(0, 0, 100, 100)
      const first = rectangle(20, 20, 20, 20)
      const second = orientation === 'horizontal' ? rectangle(40 + gap, 25, 20, 10) : rectangle(25, 40 + gap, 10, 20)
      const result = engine.subtract(subject, d.combinedPaths({ paths: [first, second] }))

      expect(getClosedPathsArea(result)).toBeCloseTo(9400 + Math.max(-gap, 0) * 10, 8)
      if (gap !== 0) {
        const x = orientation === 'horizontal' ? 40 + gap / 2 : 30
        const y = orientation === 'vertical' ? 40 + gap / 2 : 30
        expect(engine.contains(d.combinedPaths({ paths: result }), d.point(x, y))).toBe(gap > 0)
      }
      expect(getClosedPathsArea(engine.subtract(subject, d.combinedPaths({ paths: [second, first] })))).toBeCloseTo(
        getClosedPathsArea(result),
        8,
      )
    },
  )

  it.each(roundedNearContactCases)(
    'keeps a near-contact cut closed for $orientation holes at position $position with a rounded outer boundary',
    ({ orientation, position }) => {
      const first = rectangle(position, 20, 20, 20)
      const second =
        orientation === 'horizontal'
          ? rectangle(position + 20.000001, 25, 20, 10)
          : rectangle(position + 5, 40.000001, 10, 20)
      const result = engine.subtract(rectangle(0, 0, 100, 100, 10), d.combinedPaths({ paths: [first, second] }))

      expect(getClosedPathsArea(result)).toBeCloseTo(9400 - (4 - Math.PI) * 100, 7)
    },
  )

  it.each(nearContactCases)('handles $orientation holes at $position with radius $radius and gap $gap', (testCase) => {
    const { radius, gap, orientation, position } = testCase
    const subject = rectangle(0, 0, 100, 100, 10)
    const first = rectangle(position, 20, 20, 20, radius)
    const second =
      orientation === 'horizontal'
        ? rectangle(position + 20 + gap, 25, 20, 10, Math.min(radius, 5))
        : rectangle(position + 5, 40 + gap, 10, 20, Math.min(radius, 5))
    const result = engine.subtract(subject, d.combinedPaths({ paths: [first, second] }))
    const resultArea = getClosedPathsArea(result)
    const subjectArea = 10000 - (4 - Math.PI) * 100
    const firstArea = 400 - (4 - Math.PI) * radius ** 2
    const secondArea = 200 - (4 - Math.PI) * Math.min(radius, 5) ** 2

    expect(resultArea).toBeGreaterThanOrEqual(subjectArea - firstArea - secondArea - 1e-7)
    expect(resultArea).toBeLessThanOrEqual(subjectArea - Math.max(firstArea, secondArea) + 1e-7)
    if (gap >= 0) {
      expect(resultArea).toBeCloseTo(subjectArea - firstArea - secondArea, 7)
    }
    expect(getClosedPathsArea(engine.subtract(subject, d.combinedPaths({ paths: [second, first] })))).toBeCloseTo(
      resultArea,
      7,
    )
    expect(getClosedPathsArea(engine.union([...result, first, second]))).toBeCloseTo(subjectArea, 7)
    expect(getClosedPathsArea(engine.intersect(d.combinedPaths({ paths: result }), first))).toBeCloseTo(0, 7)
  })

  it.each([34.999999, 34.9999999, 35, 35.0000001, 35.000001])(
    'exports short arc fragments after splitting at x=%s',
    (x) => {
      const circle = rectangle(20, 20, 30, 30, 15)
      const strip = rectangle(x, 0, 30, 70)
      const offset = x - 35
      const leftArea = (Math.PI * 225) / 2 + offset * Math.sqrt(225 - offset ** 2) + 225 * Math.asin(offset / 15)
      const rightArea = Math.PI * 225 - leftArea

      expect(getClosedPathsArea(engine.union([circle, strip]))).toBeCloseTo(2100 + leftArea, 7)
      expect(getClosedPathsArea(engine.union([strip, circle]))).toBeCloseTo(2100 + leftArea, 7)
      expect(getClosedPathsArea(engine.intersect(circle, strip))).toBeCloseTo(rightArea, 7)
      expect(getClosedPathsArea(engine.subtract(circle, strip))).toBeCloseTo(leftArea, 7)
      expect(getClosedPathsArea(engine.subtract(strip, circle))).toBeCloseTo(2100 - rightArea, 7)
    },
  )

  it('unites a contained path that shares an R15 arc in either order', () => {
    const circle = rectangle(-15, -15, 30, 30, 15)
    const sharedArc = pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 15,
      start: d.point(0, 15),
      sweepAngle: -Math.PI,
    })
    const halfDisk = d.solidPath({
      segments: [sharedArc, d.linePathSegment({ start: d.point(0, -15), end: d.point(0, 15) })],
    })
    const forward = engine.union([circle, halfDisk])
    const reverse = engine.union([halfDisk, circle])

    expect(getClosedPathsArea(forward)).toBeCloseTo(Math.PI * 225, 7)
    expect(getClosedPathsArea(reverse)).toBeCloseTo(Math.PI * 225, 7)
    expect(forward).toHaveLength(1)
    expect(forward[0].type).toBe('solid-path')
    expect(engine.subtract(halfDisk, circle)).toEqual([])
  })

  it.each([15, 30])('subtracts two radius-15 circles with center distance %s, retaining their radii', (distance) => {
    const radius = 15
    const first = rectangle(20, 35, 30, 30, radius)
    const second = rectangle(20 + distance, 35, 30, 30, radius)
    const result = engine.subtract(rectangle(0, 0, 100, 100), d.combinedPaths({ paths: [first, second] }))
    const lens =
      2 * radius ** 2 * Math.acos(distance / (2 * radius)) - (distance * Math.sqrt(4 * radius ** 2 - distance ** 2)) / 2

    expect(getClosedPathsArea(result)).toBeCloseTo(10000 - (2 * Math.PI * radius ** 2 - lens), 7)
    const arcs = getSegments(result).filter(narrowers.is.arcPathSegment)
    expect(arcs.length).toBeGreaterThan(0)
    arcs.forEach((arc) => expect(arc.radius.toNumber()).toBeCloseTo(radius, 10))
  })

  it('handles combined operands containing holes', () => {
    const frameResult = d.cutoutPath({
      segments: rectangle(10, 10, 60, 60).segments,
      holes: [rectangle(20, 20, 20, 20)],
    })
    const source = rectangle(0, 0, 100, 100)
    const removed = engine.subtract(source, d.combinedPaths({ paths: [frameResult, rectangle(80, 80, 10, 10)] }))

    expect(getClosedPathsArea(removed)).toBeCloseTo(6700, 8)
    expect(removed).toHaveLength(2)
    expect(engine.contains(d.combinedPaths({ paths: removed }), d.point(5, 5))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: removed }), d.point(15, 15))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: removed }), d.point(30, 30))).toBe(true)
    expect(engine.contains(d.combinedPaths({ paths: removed }), d.point(85, 85))).toBe(false)

    const intersected = engine.intersect(
      d.combinedPaths({ paths: [frameResult, rectangle(80, 80, 10, 10)] }),
      rectangle(0, 0, 75, 75),
    )
    expect(getClosedPathsArea(intersected)).toBeCloseTo(3200, 8)
  })

  it('treats overlapping combined source paths as one region', () => {
    const source = d.combinedPaths({ paths: [rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10)] })

    expect(getClosedPathsArea(engine.subtract(source, rectangle(0, 0, 1, 1)))).toBeCloseTo(149, 8)
    expect(getClosedPathsArea(engine.intersect(source, rectangle(7, 0, 1, 10)))).toBeCloseTo(10, 8)
  })

  it('handles a cutout with three input holes', () => {
    const subject = d.cutoutPath({
      segments: rectangle(0, 0, 100, 100).segments,
      holes: [rectangle(10, 10, 10, 10), rectangle(40, 10, 10, 10), rectangle(70, 10, 10, 10)],
    })
    const result = engine.intersect(subject, rectangle(-10, -10, 120, 120))

    expect(getClosedPathsArea(result)).toBeCloseTo(9700, 8)
    expect(result).toHaveLength(1)
    if (!narrowers.is.cutoutPath(result[0])) {
      throw new Error('Expected a cutout path')
    }
    expect(result[0].holes).toHaveLength(3)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(15, 15))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(45, 15))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(75, 15))).toBe(false)
    expect(engine.contains(d.combinedPaths({ paths: result }), d.point(5, 5))).toBe(true)
  })

  it('merges shapes that touch along an edge during union', () => {
    const result = engine.union([rectangle(0, 0, 10, 10), rectangle(10, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('solid-path')
    expect(getClosedPathsArea(result)).toBeCloseTo(200, 8)
  })

  it('handles rotated polygons and off-axis intersections', () => {
    const diamond = polygon([
      [5, 0],
      [10, 5],
      [5, 10],
      [0, 5],
    ])
    const lowerRight = rectangle(5, 0, 5, 5)
    const enclosing = rectangle(0, 0, 10, 10)

    expect(getClosedPathsArea(engine.union([diamond, lowerRight]))).toBeCloseTo(62.5, 8)
    expect(getClosedPathsArea(engine.intersect(diamond, lowerRight))).toBeCloseTo(12.5, 8)
    expect(getClosedPathsArea(engine.subtract(diamond, lowerRight))).toBeCloseTo(37.5, 8)
    expect(getClosedPathsArea(engine.intersect(diamond, enclosing))).toBeCloseTo(50, 8)
    expect(getClosedPathsArea(engine.subtract(enclosing, diamond))).toBeCloseTo(50, 8)
  })

  describe('clipping paths to closed material', () => {
    it('keeps an open path that is fully inside the clipping shape', () => {
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(10, 10), end: d.point(90, 90) })],
      })
      const clippingPath = rectangle(0, 0, 100, 100)

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('open-path')
      t.expectPoint(result[0].segments[0].start, { x: 10, y: 10 })
      t.expectPoint(result[0].segments[0].end, { x: 90, y: 90 })
    })

    it('returns no pieces for a path fully outside the clipping shapes', () => {
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(110, 10), end: d.point(120, 10) })],
      })
      const clippingPath = rectangle(0, 0, 100, 100)

      expect(engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))).toEqual([])
    })

    it('cuts an open line at the clipping boundary and keeps the inside piece', () => {
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(-10, 50), end: d.point(110, 50) })],
      })
      const clippingPath = rectangle(0, 0, 100, 100)

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('open-path')
      t.expectPoint(result[0].segments[0].start, { x: 0, y: 50 })
      t.expectPoint(result[0].segments[0].end, { x: 100, y: 50 })
    })

    it('returns separate pieces for separate clipping shapes', () => {
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(-10, 10), end: d.point(110, 10) })],
      })

      const result = engine.clip(
        source,
        d.combinedPaths({ paths: [rectangle(0, 0, 20, 20), rectangle(40, 0, 20, 20)] }),
      )

      expect(result).toHaveLength(2)
      t.expectPoint(result[0].segments[0].start, { x: 0, y: 10 })
      t.expectPoint(result[0].segments[0].end, { x: 20, y: 10 })
      t.expectPoint(result[1].segments[0].start, { x: 40, y: 10 })
      t.expectPoint(result[1].segments[0].end, { x: 60, y: 10 })
    })

    it('clips a line against a circular clipping shape', () => {
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(-20, 0), end: d.point(20, 0) })],
      })
      const clippingPath = rectangle(-10, -10, 20, 20, 10)

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('open-path')
      t.expectPoint(result[0].segments[0].start, { x: -10, y: 0 })
      t.expectPoint(result[0].segments[0].end, { x: 10, y: 0 })
    })

    it('clips an arc segment at rectangle boundaries', () => {
      const source = d.openPath({
        segments: [
          pathSegments.arc.fromCenter({
            center: d.point(0, 0),
            radius: 15,
            start: d.point(15, 0),
            sweepAngle: Math.PI,
          }),
        ],
      })
      const clippingPath = rectangle(-10, -20, 20, 40)

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(1)
      expect(result[0].segments).toHaveLength(1)
      const segment = result[0].segments[0]
      expect(segment.type).toBe('arc-path-segment')
      t.expectPoint(segment.start, { x: 10, y: Math.sqrt(125) })
      t.expectPoint(segment.end, { x: -10, y: Math.sqrt(125) })
    })

    it('removes the part of a path inside a clipping hole', () => {
      const outer = rectangle(0, 0, 100, 100)
      const hole = rectangle(40, 40, 20, 20)
      const clippingPath = d.cutoutPath({
        segments: outer.segments,
        holes: [d.solidPath({ segments: hole.segments })],
      })
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(10, 50), end: d.point(90, 50) })],
      })

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(2)
      t.expectPoint(result[0].segments[0].start, { x: 10, y: 50 })
      t.expectPoint(result[0].segments[0].end, { x: 40, y: 50 })
      t.expectPoint(result[1].segments[0].start, { x: 60, y: 50 })
      t.expectPoint(result[1].segments[0].end, { x: 90, y: 50 })
    })

    it('returns a solid path when a closed input remains closed', () => {
      const source = rectangle(20, 20, 60, 60)
      const clippingPath = rectangle(0, 0, 100, 100)

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('solid-path')
      expect(result[0].segments).toHaveLength(4)
    })

    it('returns an open path when clipping opens a closed input', () => {
      const source = rectangle(-10, -10, 20, 20)
      const clippingPath = rectangle(0, 0, 100, 100)

      const result = engine.clip(source, d.combinedPaths({ paths: [clippingPath] }))

      expect(result).toHaveLength(1)
      expect(result[0].type).toBe('open-path')
    })

    it('processes the outline and holes of a cutout input separately', () => {
      const outer = rectangle(0, 0, 100, 100)
      const hole = rectangle(20, 20, 20, 20)
      const source = d.cutoutPath({
        segments: outer.segments,
        holes: [d.solidPath({ segments: hole.segments })],
      })

      const result = engine.clip(source, d.combinedPaths({ paths: [rectangle(-10, -10, 120, 120)] }))

      expect(result).toHaveLength(2)
      expect(result.every((piece) => piece.type === 'solid-path')).toBe(true)
    })

    it('returns no pieces without clipping shapes or input segments', () => {
      const source = d.openPath({
        segments: [d.linePathSegment({ start: d.point(0, 0), end: d.point(10, 0) })],
      })

      expect(engine.clip(source, d.combinedPaths<ClosedPathSchema>())).toEqual([])
      expect(engine.clip(d.openPath(), d.combinedPaths({ paths: [rectangle(0, 0, 100, 100)] }))).toEqual([])
      expect(engine.clip(source, d.combinedPaths({ paths: [d.solidPath()] }))).toEqual([])
    })
  })

  describe('point containment', () => {
    it('contains points inside solid paths and on their boundaries, including arcs', () => {
      const solid = rectangle(0, 0, 10, 10)
      const rounded = circle(10)

      expect(engine.contains(solid, d.point(5, 5))).toBe(true)
      expect(engine.contains(solid, d.point(-1, 5))).toBe(false)
      expect(engine.contains(solid, d.point(0, 5))).toBe(true)
      expect(engine.contains(solid, d.point(10, 10))).toBe(true)

      expect(engine.contains(rounded, d.point(0, 0))).toBe(true)
      expect(engine.contains(rounded, d.point(10, 0))).toBe(true)
      expect(engine.contains(rounded, d.point(11, 0))).toBe(false)
    })

    it('excludes holes but counts their boundaries', () => {
      const path = frame(0, 0, 10, 2)

      expect(engine.contains(path, d.point(1, 5))).toBe(true)
      expect(engine.contains(path, d.point(5, 5))).toBe(false)
      expect(engine.contains(path, d.point(2, 5))).toBe(true)
      expect(engine.contains(path, d.point(2, 2))).toBe(true)
      expect(engine.contains(path, d.point(-1, 5))).toBe(false)
    })

    it('treats combined paths as a union', () => {
      const first = rectangle(0, 0, 10, 10)
      const second = rectangle(20, 0, 10, 10)
      const paths = d.combinedPaths({ paths: [first, second] })

      expect(engine.contains(paths, d.point(5, 5))).toBe(true)
      expect(engine.contains(paths, d.point(25, 5))).toBe(true)
      expect(engine.contains(paths, d.point(15, 5))).toBe(false)
      expect(engine.contains(paths, d.point(0, 0))).toBe(true)

      const cutout = frame(0, 0, 10, 2)
      const infill = rectangle(3, 3, 4, 4)
      expect(engine.contains(d.combinedPaths({ paths: [cutout, infill] }), d.point(5, 5))).toBe(true)
    })

    it('contains no points for empty paths', () => {
      const point = d.point(0, 0)

      expect(engine.contains(d.solidPath(), point)).toBe(false)
      expect(engine.contains(d.combinedPaths<ClosedPathSchema>(), point)).toBe(false)
    })

    it('counts a shared inner-arc junction once, before and after cutting a hole', () => {
      const outer = rectangle(-10, -10, 20, 20, 10)
      const hole = rectangle(-2, -2, 4, 4)
      const cutout = d.cutoutPath({
        segments: outer.segments,
        holes: [d.solidPath({ segments: hole.segments })],
      })
      const point = d.point(0, 0)

      expect(engine.contains(outer, point)).toBe(true)
      expect(engine.contains(cutout, point)).toBe(false)
    })

    it('does not merge distinct intersections outside the coordinate tolerance', () => {
      const width = EPSILON.times(4)
      const target = rectPath(
        {
          x: new BigNumber(10),
          y: new BigNumber(0),
          width,
          height: new BigNumber(10),
        },
        d.cornerRadius(),
      )

      expect(engine.contains(target, d.point(0, 5))).toBe(false)
      expect(
        engine.contains(target, {
          x: new BigNumber(10).plus(width.dividedBy(2)),
          y: new BigNumber(5),
        }),
      ).toBe(true)
      expect(
        engine.contains(target, {
          x: new BigNumber(10).plus(width.times(2)),
          y: new BigNumber(5),
        }),
      ).toBe(false)
    })

    it.each(['0.0001', '1', '1000000'])('uses the same radial distance tolerance for radius %s', (value) => {
      const radius = new BigNumber(value)
      const target = rectPath(
        {
          x: radius.negated(),
          y: radius.negated(),
          width: radius.times(2),
          height: radius.times(2),
        },
        {
          topLeft: radius,
          topRight: radius,
          bottomLeft: radius,
          bottomRight: radius,
        },
      )

      expect(
        engine.contains(target, {
          x: new BigNumber(0),
          y: radius.plus(EPSILON.dividedBy(2)),
        }),
      ).toBe(true)
      expect(
        engine.contains(target, {
          x: new BigNumber(0),
          y: radius.plus(EPSILON.times(2)),
        }),
      ).toBe(false)
      expect(
        engine.contains(target, {
          x: new BigNumber(0),
          y: radius.minus(EPSILON.times(2)),
        }),
      ).toBe(true)
    })

    it('checks every region and treats boundary points as inside', () => {
      const first = rectangle(0, 0, 10, 10)
      const second = rectangle(20, 0, 10, 10)
      const paths = d.combinedPaths({ paths: [first, second] })

      expect(engine.contains(paths, d.point(5, 5))).toBe(true)
      expect(engine.contains(paths, d.point(25, 5))).toBe(true)
      expect(engine.contains(paths, d.point(15, 5))).toBe(false)
      expect(engine.contains(paths, d.point(0, 0))).toBe(true)
    })
  })
})
