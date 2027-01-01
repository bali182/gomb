import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { POSITION_EPSILON } from '../../constants/layout'
import type { PointSchema } from '../../schemas/geometry'
import type { PathSegmentSchema } from '../../schemas/pathSegments'
import type { ClosedPathSchema, SolidPathSchema } from '../../schemas/paths'
import { d } from '../../testData'
import { narrowers } from '../../utils/narrowers'
import { closedPaths } from './closedPaths'
import { pathSegments } from './pathSegments'
import { rectPath } from './rectPath'

type NearContactCase = {
  radius: number
  gap: number
  orientation: 'horizontal' | 'vertical'
  position: number
}

const rectangle = (x: number, y: number, width: number, height: number, radius = 0): SolidPathSchema => {
  return rectPath(
    d.rect({ x, y, width, height }),
    d.cornerRadius({ topLeft: radius, topRight: radius, bottomLeft: radius, bottomRight: radius }),
  )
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

const isInside = (pathsToInspect: readonly ClosedPathSchema[], x: number, y: number): boolean => {
  return isInsideRectilinearClosedPaths(pathsToInspect, x, y)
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

const getRectilinearWinding = (segments: readonly PathSegmentSchema[], x: number, y: number): number => {
  return segments.reduce((winding, segment) => {
    if (!narrowers.is.linePathSegment(segment)) {
      throw new Error('Expected rectilinear path segments')
    }
    const startX = segment.start.x.toNumber()
    const startY = segment.start.y.toNumber()
    const endX = segment.end.x.toNumber()
    const endY = segment.end.y.toNumber()
    const cross = (endX - startX) * (y - startY) - (x - startX) * (endY - startY)
    if (startY <= y && endY > y && cross > 0) {
      return winding + 1
    }
    if (startY > y && endY <= y && cross < 0) {
      return winding - 1
    }
    return winding
  }, 0)
}

const isInsideRectilinearClosedPath = (path: ClosedPathSchema, x: number, y: number): boolean => {
  if (getRectilinearWinding(path.segments, x, y) === 0) {
    return false
  }
  if (narrowers.is.solidPath(path)) {
    return true
  }
  return path.holes.every((hole) => getRectilinearWinding(hole.segments, x, y) === 0)
}

const isInsideRectilinearClosedPaths = (pathsToInspect: readonly ClosedPathSchema[], x: number, y: number): boolean => {
  return pathsToInspect.some((path) => isInsideRectilinearClosedPath(path, x, y))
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

describe('self-intersecting closed paths', () => {
  const enclosing = rectangle(-20, -20, 40, 40)

  it.each([false, true])('keeps both lobes of a zero-signed-area bow tie, reversed=%s', (reversed) => {
    const points: readonly (readonly [number, number])[] = [
      [0, 0],
      [10, 10],
      [0, 10],
      [10, 0],
    ]
    const crossing = polygon(reversed ? [...points].reverse() : points)
    const normalized = closedPaths.intersect([crossing], [enclosing])

    expect(normalized).toHaveLength(2)
    expect(getClosedPathsArea(normalized)).toBeCloseTo(50, 8)
    expect(isInside(normalized, 5, 2)).toBe(true)
    expect(isInside(normalized, 5, 8)).toBe(true)
    expect(isInside(normalized, 1, 5)).toBe(false)
    expect(getClosedPathsArea(closedPaths.subtract([crossing], [rectangle(0, 0, 10, 5)]))).toBeCloseTo(25, 8)
    expect(getClosedPathsArea(closedPaths.subtract([enclosing], [crossing]))).toBeCloseTo(1550, 8)
    expect(getClosedPathsArea(closedPaths.union([crossing, rectangle(0, 0, 10, 5)]))).toBeCloseTo(75, 8)
    expect(closedPaths.isContainedBy([crossing], [enclosing])).toBe(true)
    expect(closedPaths.isContainedBy([crossing], [rectangle(0, 0, 10, 5)])).toBe(false)
  })

  it.each([false, true])('splits several crossings without changing non-zero fill, reversed=%s', (reversed) => {
    const points: readonly (readonly [number, number])[] = [
      [0, 0],
      [10, 10],
      [0, 10],
      [10, 0],
      [5, 12],
    ]
    const source = polygon(reversed ? [...points].reverse() : points)
    const normalized = closedPaths.intersect([source], [enclosing])

    for (let x = 0.25; x < 10; x += 0.5) {
      for (let y = 0.125; y < 12; y += 0.5) {
        expect(isInside(normalized, x, y)).toBe(isInside([source], x, y))
      }
    }
  })

  it.each([false, true])('preserves self-touching loops and retraced edges, reversed=%s', (reversed) => {
    const points: readonly (readonly [number, number])[] = [
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
      [0, 0],
      [-4, 0],
      [-4, -4],
      [0, -4],
      [0, 0],
      [2, -2],
      [0, 0],
    ]
    const source = polygon(reversed ? [...points].reverse() : points)
    const normalized = closedPaths.intersect([source], [enclosing])

    expect(getClosedPathsArea(normalized)).toBeCloseTo(32, 8)
    expect(isInside(normalized, 2, 2)).toBe(true)
    expect(isInside(normalized, -2, -2)).toBe(true)
    expect(isInside(normalized, 1, -1.5)).toBe(false)
  })

  it.each([false, true])('resolves partially overlapping edges using non-zero fill, opposite=%s', (opposite) => {
    const inner: readonly (readonly [number, number])[] = [
      [0, 0],
      [5, 0],
      [5, 5],
      [0, 5],
      [0, 0],
    ]
    const source = polygon([[0, 0], [10, 0], [10, 10], [0, 10], [0, 0], ...(opposite ? [...inner].reverse() : inner)])
    const normalized = closedPaths.intersect([source], [enclosing])

    expect(getClosedPathsArea(normalized)).toBeCloseTo(opposite ? 75 : 100, 8)
    expect(isInside(normalized, 2, 2)).toBe(!opposite)
    expect(isInside(normalized, 7, 7)).toBe(true)
  })

  it('removes a retraced circular arc without filling the space next to it', () => {
    const source = d.solidPath({
      segments: [
        ...getClosedLineSegments(
          [
            [0, 0],
            [10, 0],
            [10, 10],
            [0, 10],
            [0, 0],
          ].map(([x, y]) => d.point(x, y)),
        ),
        pathSegments.arc.fromCenter({
          center: d.point(5, 0),
          radius: 5,
          start: d.point(0, 0),
          sweepAngle: Math.PI,
        }),
        pathSegments.arc.fromCenter({
          center: d.point(5, 0),
          radius: 5,
          start: d.point(10, 0),
          sweepAngle: -Math.PI,
        }),
      ],
    })

    const normalized = closedPaths.intersect([source], [enclosing])

    expect(getClosedPathsArea(normalized)).toBeCloseTo(100, 8)
    expect(isInside(normalized, 5, 5)).toBe(true)
    expect(isInside(normalized, 5, -2)).toBe(false)
  })

  it.each([
    { reversed: false, opposite: false },
    { reversed: false, opposite: true },
    { reversed: true, opposite: false },
    { reversed: true, opposite: true },
  ])(
    'retains intersecting circular arcs and their winding, reversed=$reversed opposite=$opposite',
    ({ reversed, opposite }) => {
      const sweep = (negative: boolean): number => {
        return negative ? -Math.PI : Math.PI
      }
      const leftSweep = sweep(reversed)
      const rightSweep = sweep(reversed !== opposite)
      const source = d.solidPath({
        segments: [
          pathSegments.arc.fromCenter({
            center: d.point(-3, 0),
            radius: 5,
            start: d.point(0, 4),
            sweepAngle: leftSweep,
          }),
          pathSegments.arc.fromCenter({
            center: d.point(-3, 0),
            radius: 5,
            start: d.point(-6, -4),
            sweepAngle: leftSweep,
          }),
          pathSegments.arc.fromCenter({
            center: d.point(3, 0),
            radius: 5,
            start: d.point(0, 4),
            sweepAngle: rightSweep,
          }),
          pathSegments.arc.fromCenter({
            center: d.point(3, 0),
            radius: 5,
            start: d.point(6, -4),
            sweepAngle: rightSweep,
          }),
        ],
      })
      const normalized = closedPaths.intersect([source], [enclosing])
      const overlap = 50 * Math.acos(0.6) - 24
      const area = 50 * Math.PI - overlap * (opposite ? 2 : 1)

      expect(getClosedPathsArea(normalized)).toBeCloseTo(area, 7)
      expect(getClosedPathsArea(closedPaths.union([source, rectangle(15, 15, 2, 2)]))).toBeCloseTo(area + 4, 7)
      expect(getClosedPathsArea(closedPaths.subtract([enclosing], [source]))).toBeCloseTo(1600 - area, 7)
      expect(closedPaths.isContainedBy([source], [enclosing])).toBe(true)
      expect(closedPaths.isPointInside(d.point(0.1, 0.3), normalized)).toBe(!opposite)
      expect(closedPaths.isPointInside(d.point(-5, 0.3), normalized)).toBe(true)
      expect(closedPaths.isPointInside(d.point(5, 0.3), normalized)).toBe(true)
      for (const segment of getSegments(normalized)) {
        expect(narrowers.is.arcPathSegment(segment)).toBe(true)
        if (narrowers.is.arcPathSegment(segment)) {
          expect(segment.radius.toNumber()).toBeCloseTo(5, 8)
        }
      }
    },
  )
})

describe('closed path boolean operations', () => {
  it.each([34.999999, 34.9999999, 35, 35.0000001, 35.000001])(
    'exports short arc fragments after splitting at x=%s',
    (x) => {
      const circle = rectangle(20, 20, 30, 30, 15)
      const strip = rectangle(x, 0, 30, 70)
      const offset = x - 35
      const leftArea = (Math.PI * 225) / 2 + offset * Math.sqrt(225 - offset ** 2) + 225 * Math.asin(offset / 15)
      const rightArea = Math.PI * 225 - leftArea

      expect(getClosedPathsArea(closedPaths.union([circle, strip]))).toBeCloseTo(2100 + leftArea, 7)
      expect(getClosedPathsArea(closedPaths.union([strip, circle]))).toBeCloseTo(2100 + leftArea, 7)
      expect(getClosedPathsArea(closedPaths.intersect([circle], [strip]))).toBeCloseTo(rightArea, 7)
      expect(getClosedPathsArea(closedPaths.subtract([circle], [strip]))).toBeCloseTo(leftArea, 7)
      expect(getClosedPathsArea(closedPaths.subtract([strip], [circle]))).toBeCloseTo(2100 - rightArea, 7)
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
    const expectedArea = Math.PI * 225

    const forward = closedPaths.union([circle, halfDisk])
    const reverse = closedPaths.union([halfDisk, circle])

    expect(getClosedPathsArea(forward)).toBeCloseTo(expectedArea, 7)
    expect(getClosedPathsArea(reverse)).toBeCloseTo(expectedArea, 7)
    expect(forward).toHaveLength(1)
    expect(forward[0].type).toBe('solid-path')
    expect(closedPaths.isContainedBy([halfDisk], [circle])).toBe(true)
  })

  it('unites overlapping rectangles and keeps disconnected islands', () => {
    const result = closedPaths.union([rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10), rectangle(30, 0, 10, 10)])

    expect(result).toHaveLength(2)
    expect(getClosedPathsArea(result)).toBeCloseTo(250, 8)
    expect(isInside(result, 7, 5)).toBe(true)
    expect(isInside(result, 20, 5)).toBe(false)
    expect(isInside(result, 35, 5)).toBe(true)
  })

  it('subtracts overlapping holes without restoring an earlier hole', () => {
    const result = closedPaths.subtract([rectangle(0, 0, 10, 10)], [rectangle(2, 2, 4, 4), rectangle(4, 4, 4, 4)])

    expect(getClosedPathsArea(result)).toBeCloseTo(72, 8)
    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('cutout-path')
    expect(isInside(result, 3, 3)).toBe(false)
    expect(isInside(result, 5, 5)).toBe(false)
    expect(isInside(result, 7, 7)).toBe(false)
    expect(isInside(result, 1, 1)).toBe(true)
  })

  it('handles a hole containing an earlier hole and one opening onto the outside', () => {
    const subject = rectangle(0, 0, 10, 10)
    const first = rectangle(2, 2, 4, 4)

    expect(getClosedPathsArea(closedPaths.subtract([subject], [first, rectangle(1, 1, 6, 6)]))).toBeCloseTo(64, 8)
    const opened = closedPaths.subtract([subject], [first, rectangle(4, -1, 4, 8)])
    expect(getClosedPathsArea(opened)).toBeCloseTo(64, 8)
    expect(isInside(opened, 5, 0.5)).toBe(false)
    expect(isInside(opened, 3, 3)).toBe(false)
  })

  it('preserves a material island enclosed by several holes, including a later cut through it', () => {
    const result = closedPaths.subtract(
      [rectangle(0, 0, 100, 100)],
      [rectangle(10, 10, 80, 20), rectangle(10, 70, 80, 20), rectangle(10, 10, 20, 80), rectangle(70, 10, 20, 80)],
    )

    expect(result).toHaveLength(2)
    expect(result.some(narrowers.is.cutoutPath)).toBe(true)
    expect(result.some(narrowers.is.solidPath)).toBe(true)
    expect(getClosedPathsArea(result)).toBeCloseTo(5200, 8)
    expect(isInside(result, 50, 50)).toBe(true)
    expect(isInside(result, 20, 50)).toBe(false)
    const split = closedPaths.subtract([...result], [rectangle(45, -10, 10, 120)])
    expect(getClosedPathsArea(split)).toBeCloseTo(4600, 8)
    expect(isInside(split, 50, 50)).toBe(false)
    expect(isInside(split, 40, 50)).toBe(true)
  })

  it('fills an existing hole during union and keeps holes during intersection', () => {
    const frame = closedPaths.subtract([rectangle(0, 0, 10, 10)], [rectangle(2, 2, 6, 6)])
    const filled = closedPaths.union([...frame, rectangle(1, 1, 8, 8)])
    expect(getClosedPathsArea(filled)).toBeCloseTo(100, 8)
    expect(isInside(filled, 5, 5)).toBe(true)
    const clipped = closedPaths.intersect(frame, [rectangle(0, 0, 5, 10)])
    expect(getClosedPathsArea(clipped)).toBeCloseTo(32, 8)
    expect(isInside(clipped, 3, 5)).toBe(false)
    expect(isInside(clipped, 1, 5)).toBe(true)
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
    const frame = d.cutoutPath({ segments: outer.segments, holes: [hole] })

    const clipped = closedPaths.intersect([frame], [rectangle(-1, -1, 12, 12)])

    expect(getClosedPathsArea(clipped)).toBeCloseTo(64, 8)
    expect(clipped).toHaveLength(1)
    expect(clipped[0].type).toBe('cutout-path')
    expect(isInside(clipped, 5, 5)).toBe(false)
    expect(isInside(clipped, 1, 5)).toBe(true)
  })

  it('clips disconnected islands independently', () => {
    const islands = closedPaths.union([rectangle(0, 0, 20, 20), rectangle(40, 0, 20, 20)])
    const strip = rectangle(10, -10, 40, 40)
    expect(getClosedPathsArea(closedPaths.intersect(islands, [strip]))).toBeCloseTo(400, 8)
    expect(getClosedPathsArea(closedPaths.subtract(islands, [strip]))).toBeCloseTo(400, 8)
  })

  it('distinguishes coverage from being inside a hole', () => {
    const subject = rectangle(0, 0, 10, 10)
    const hole = rectangle(2, 2, 6, 6)
    const frame = closedPaths.subtract([subject], [hole])
    expect(closedPaths.isContainedBy([hole], [subject])).toBe(true)
    expect(closedPaths.isContainedBy([hole], frame)).toBe(false)
    expect(closedPaths.isContainedBy(frame, [subject])).toBe(true)
  })

  it('handles empty and identical operands', () => {
    const empty: ClosedPathSchema[] = []
    const subject = rectangle(0, 0, 10, 10)
    expect(closedPaths.subtract([subject], [subject])).toEqual([])
    expect(closedPaths.intersect([subject], empty)).toEqual([])
    expect(getClosedPathsArea(closedPaths.union([subject]))).toBeCloseTo(100, 8)
    expect(closedPaths.isContainedBy(empty, [subject])).toBe(true)
    expect(closedPaths.isContainedBy([subject], empty)).toBe(false)
    expect(closedPaths.union([])).toEqual([])
    expect(getClosedPathsArea(closedPaths.union([d.solidPath(), subject]))).toBeCloseTo(100, 8)
    expect(closedPaths.intersect([subject], [d.solidPath()])).toEqual([])
    expect(getClosedPathsArea(closedPaths.subtract([subject], [d.solidPath()]))).toBeCloseTo(100, 8)
    expect(closedPaths.isContainedBy([d.solidPath()], [subject])).toBe(true)
  })
})

describe.each(['horizontal', 'vertical'] as const)('nearby %s hole boundaries', (orientation) => {
  const gaps = [-0.0001, -0.000011, -0.000009, -0.000001, 0, 0.000001, 0.000005, 0.000009, 0.000011, 0.0001]

  it.each(gaps)('keeps the correct area and material for separation %s mm', (gap) => {
    const subject = rectangle(0, 0, 100, 100)
    const first = rectangle(20, 20, 20, 20)
    const second = orientation === 'horizontal' ? rectangle(40 + gap, 25, 20, 10) : rectangle(25, 40 + gap, 10, 20)
    const result = closedPaths.subtract([subject], [first, second])
    expect(getClosedPathsArea(result)).toBeCloseTo(9400 + Math.max(-gap, 0) * 10, 8)
    if (gap !== 0) {
      const x = orientation === 'horizontal' ? 40 + gap / 2 : 30
      const y = orientation === 'vertical' ? 40 + gap / 2 : 30
      expect(isInside(result, x, y)).toBe(gap > 0)
    }
    expect(getClosedPathsArea(closedPaths.subtract([subject], [second, first]))).toBeCloseTo(
      getClosedPathsArea(result),
      8,
    )
  })

  it.each([10, 20])('keeps a near-contact cut closed at position %s with a rounded outer boundary', (position) => {
    const first = rectangle(position, 20, 20, 20)
    const second =
      orientation === 'horizontal'
        ? rectangle(position + 20.000001, 25, 20, 10)
        : rectangle(position + 5, 40.000001, 10, 20)
    const result = closedPaths.subtract([rectangle(0, 0, 100, 100, 10)], [first, second])
    expect(getClosedPathsArea(result)).toBeCloseTo(9400 - (4 - Math.PI) * 100, 7)
  })
})

describe('near-contact regression matrix', () => {
  const cases: NearContactCase[] = []
  for (const radius of [0, 5, 10]) {
    for (const gap of [
      -0.0001, -0.000011, -0.000009, -0.000001, -0.0000001, 0, 0.0000001, 0.000001, 0.000009, 0.000011, 0.0001,
    ]) {
      for (const orientation of ['horizontal', 'vertical'] as const) {
        for (const position of [0, 10, 20]) {
          cases.push({ radius, gap, orientation, position })
        }
      }
    }
  }

  it.each(cases)('handles $orientation holes at $position with radius $radius and gap $gap', (testCase) => {
    const { radius, gap, orientation, position } = testCase
    const subject = rectangle(0, 0, 100, 100, 10)
    const first = rectangle(position, 20, 20, 20, radius)
    const second =
      orientation === 'horizontal'
        ? rectangle(position + 20 + gap, 25, 20, 10, Math.min(radius, 5))
        : rectangle(position + 5, 40 + gap, 10, 20, Math.min(radius, 5))
    const result = closedPaths.subtract([subject], [first, second])
    const resultArea = getClosedPathsArea(result)
    const subjectArea = 10000 - (4 - Math.PI) * 100
    const firstArea = 400 - (4 - Math.PI) * radius ** 2
    const secondArea = 200 - (4 - Math.PI) * Math.min(radius, 5) ** 2

    expect(resultArea).toBeGreaterThanOrEqual(subjectArea - firstArea - secondArea - 1e-7)
    expect(resultArea).toBeLessThanOrEqual(subjectArea - Math.max(firstArea, secondArea) + 1e-7)
    if (gap >= 0) {
      expect(resultArea).toBeCloseTo(subjectArea - firstArea - secondArea, 7)
    }
    expect(getClosedPathsArea(closedPaths.subtract([subject], [second, first]))).toBeCloseTo(resultArea, 7)
    expect(getClosedPathsArea(closedPaths.union([...result, first, second]))).toBeCloseTo(subjectArea, 7)
    expect(getClosedPathsArea(closedPaths.intersect(result, [first]))).toBeCloseTo(0, 7)
  })
})

describe('circular boundaries', () => {
  it.each([15, 30])('subtracts two radius-15 circles with center distance %s, retaining their radii', (distance) => {
    const radius = 15
    const first = rectangle(20, 35, 30, 30, radius)
    const second = rectangle(20 + distance, 35, 30, 30, radius)
    const result = closedPaths.subtract([rectangle(0, 0, 100, 100)], [first, second])
    const lens =
      2 * radius ** 2 * Math.acos(distance / (2 * radius)) - (distance * Math.sqrt(4 * radius ** 2 - distance ** 2)) / 2
    expect(getClosedPathsArea(result)).toBeCloseTo(10000 - (2 * Math.PI * radius ** 2 - lens), 7)
    const arcs = getSegments(result).filter(narrowers.is.arcPathSegment)
    expect(arcs.length).toBeGreaterThan(0)
    arcs.forEach((arc) => expect(arc.radius.toNumber()).toBeCloseTo(radius, 10))
  })
})

describe('closed path point containment', () => {
  it('contains no points when the contour is empty', () => {
    expect(closedPaths.isPointInside(d.point(0, 0), [])).toBe(false)
    expect(closedPaths.isPointInside(d.point(50, 40), [])).toBe(false)
    expect(closedPaths.isPointInside(d.point(0, 0), [d.solidPath()])).toBe(false)
    expect(closedPaths.isPointInside(d.point(50, 40), [d.solidPath()])).toBe(false)
  })

  it('counts a shared inner-arc junction once, before and after cutting a hole', () => {
    const circle = rectangle(-10, -10, 20, 20, 10)
    const hole = rectangle(-2, -2, 4, 4)
    const probe = d.point(0, 0)

    expect(closedPaths.isPointInside(probe, [circle])).toBe(true)
    expect(
      closedPaths.isPointInside(probe, [
        d.cutoutPath({
          segments: circle.segments,
          holes: [d.solidPath({ segments: hole.segments })],
        }),
      ]),
    ).toBe(false)
  })

  it('does not merge distinct intersections outside the coordinate tolerance', () => {
    const width = new BigNumber(POSITION_EPSILON).times(4)
    const target = rectPath(
      {
        x: new BigNumber(10),
        y: new BigNumber(0),
        width,
        height: new BigNumber(10),
      },
      d.cornerRadius(),
    )

    expect(closedPaths.isPointInside(d.point(0, 5), [target])).toBe(false)
    expect(
      closedPaths.isPointInside({ x: new BigNumber(10).plus(width.dividedBy(2)), y: new BigNumber(5) }, [target]),
    ).toBe(true)
    expect(
      closedPaths.isPointInside({ x: new BigNumber(10).plus(width.times(2)), y: new BigNumber(5) }, [target]),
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
    const epsilon = new BigNumber(POSITION_EPSILON)
    expect(closedPaths.isPointInside({ x: new BigNumber(0), y: radius.plus(epsilon.dividedBy(2)) }, [target])).toBe(
      true,
    )
    expect(closedPaths.isPointInside({ x: new BigNumber(0), y: radius.plus(epsilon.times(2)) }, [target])).toBe(false)
    expect(closedPaths.isPointInside({ x: new BigNumber(0), y: radius.minus(epsilon.times(2)) }, [target])).toBe(true)
  })

  it('checks every region and treats boundary points as inside', () => {
    const first = rectangle(0, 0, 10, 10)
    const second = rectangle(20, 0, 10, 10)

    expect(closedPaths.isPointInside(d.point(5, 5), [first, second])).toBe(true)
    expect(closedPaths.isPointInside(d.point(25, 5), [first, second])).toBe(true)
    expect(closedPaths.isPointInside(d.point(15, 5), [first, second])).toBe(false)
    expect(closedPaths.isPointInside(d.point(0, 0), [first])).toBe(true)
  })
})
