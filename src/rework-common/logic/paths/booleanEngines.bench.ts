import { describe, expect, it, type BenchCompareOptions } from 'vitest'

import type { BooleanEngineSchema } from '../../schemas/booleanEngine'
import type { PathSegmentSchema } from '../../schemas/pathSegments'
import type { CutoutPathSchema, PathSchema, SolidPathSchema } from '../../schemas/paths'
import { d } from '../../testData'
import { narrowers } from '../../utils/narrowers'
import { engine as flatten } from './flatten-engine'
import { pathSegments } from './pathSegments'
import { rectPath } from './rectPath'

type BooleanBenchmarkOutcome = PathSchema[] | boolean
type BooleanBenchmarkCase = {
  name: string
  run: (engine: BooleanEngineSchema) => BooleanBenchmarkOutcome
}
type BooleanBenchmarkEngineCase = {
  name: string
  engine: BooleanEngineSchema
}

const engines: readonly BooleanBenchmarkEngineCase[] = [{ name: 'flatten', engine: flatten }]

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

const createGrid = (
  columns: number,
  rows: number,
  spacing: number,
  size: number,
  radius: number,
): SolidPathSchema[] => {
  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    return rectangle(column * spacing, row * spacing, size, size, radius)
  })
}

const createHoles = (columns: number, rows: number, cellSize: number, holeSize: number): SolidPathSchema[] => {
  const inset = (cellSize - holeSize) / 2

  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    return rectangle(column * cellSize + inset, row * cellSize + inset, holeSize, holeSize)
  })
}

const createMultiHoleFrame = (columns: number, rows: number, cellSize: number, holeSize: number): CutoutPathSchema => {
  const outer = rectangle(0, 0, columns * cellSize, rows * cellSize)
  return d.cutoutPath({ segments: outer.segments, holes: createHoles(columns, rows, cellSize, holeSize) })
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

const getSegmentsLength = (segments: readonly PathSegmentSchema[]): number => {
  return segments.reduce((length, segment) => {
    if (narrowers.is.linePathSegment(segment)) {
      return (
        length +
        segment.end.x.minus(segment.start.x).pow(2).plus(segment.end.y.minus(segment.start.y).pow(2)).sqrt().toNumber()
      )
    }
    return length + segment.radius.times(Math.abs(segment.sweepAngle)).toNumber()
  }, 0)
}

const getPathSetMeasure = (pathsToMeasure: readonly PathSchema[]) => {
  let openCount = 0
  let solidCount = 0
  let cutoutCount = 0
  let holeCount = 0
  let area = 0
  let length = 0

  for (const path of pathsToMeasure) {
    if (path.type === 'open-path') {
      openCount += 1
      length += getSegmentsLength(path.segments)
      continue
    }

    const chains =
      path.type === 'cutout-path' ? [path.segments, ...path.holes.map((hole) => hole.segments)] : [path.segments]
    length += chains.reduce((total, segments) => total + getSegmentsLength(segments), 0)

    if (path.type === 'solid-path') {
      solidCount += 1
      area += Math.abs(getSegmentsArea(path.segments))
      continue
    }

    cutoutCount += 1
    holeCount += path.holes.length
    area += Math.abs(getSegmentsArea(path.segments))
    area -= path.holes.reduce((total, hole) => total + Math.abs(getSegmentsArea(hole.segments)), 0)
  }

  return { openCount, solidCount, cutoutCount, holeCount, area, length }
}

const expectEquivalentOutcome = (
  baselineOutcome: BooleanBenchmarkOutcome,
  engineOutcome: BooleanBenchmarkOutcome,
): void => {
  if (typeof baselineOutcome === 'boolean' || typeof engineOutcome === 'boolean') {
    expect(engineOutcome).toBe(baselineOutcome)
    return
  }

  const baselineMeasure = getPathSetMeasure(baselineOutcome)
  const engineMeasure = getPathSetMeasure(engineOutcome)

  expect(engineMeasure.openCount).toBe(baselineMeasure.openCount)
  expect(engineMeasure.solidCount).toBe(baselineMeasure.solidCount)
  expect(engineMeasure.cutoutCount).toBe(baselineMeasure.cutoutCount)
  expect(engineMeasure.holeCount).toBe(baselineMeasure.holeCount)
  expect(engineMeasure.area).toBeCloseTo(baselineMeasure.area, 6)
  expect(engineMeasure.length).toBeCloseTo(baselineMeasure.length, 6)
}

const unionRectangles = [rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10), rectangle(30, 0, 10, 10)]
const overlappingFrames = [frame(0, 0, 10, 2), frame(5, 0, 10, 2)]
const barThroughFrame = frame(0, 0, 10, 2)
const square = rectangle(0, 0, 10, 10)
const combinedHoles = d.combinedPaths({
  paths: [rectangle(2, 2, 4, 4), rectangle(4, 4, 4, 4)],
})
const ring = d.cutoutPath({ segments: circle(10).segments, holes: [circle(4)] })
const halfPlane = rectangle(0, -20, 20, 40)
const containsFrame = frame(0, 0, 10, 2)
const containsPoint = d.point(1, 5)
const clippedFrame = frame(0, 0, 100, 20)
const clippingRegion = d.combinedPaths({ paths: [clippedFrame] })
const lineThroughHole = d.openPath({
  segments: [d.linePathSegment({ start: d.point(10, 50), end: d.point(90, 50) })],
})
const clippingRectangle = rectangle(-10, -20, 20, 40)
const arcClippingRegion = d.combinedPaths({ paths: [clippingRectangle] })
const clippedArc = d.openPath({
  segments: [
    pathSegments.arc.fromCenter({
      center: d.point(0, 0),
      radius: 15,
      start: d.point(15, 0),
      sweepAngle: Math.PI,
    }),
  ],
})
const roundedGrid = createGrid(4, 4, 8, 10, 1)
const combinedRoundedGrid = d.combinedPaths({ paths: roundedGrid })
const gridClippingRectangle = rectangle(4, 4, 25, 25)
const holesGrid = createHoles(4, 4, 20, 10)
const combinedHolesGrid = d.combinedPaths({ paths: holesGrid })
const largeRectangle = rectangle(0, 0, 80, 80)
const largeFrame = createMultiHoleFrame(4, 4, 20, 10)
const largeFrameRegion = d.combinedPaths({ paths: [largeFrame] })
const largeFramePoint = d.point(3, 10)
const lineThroughLargeFrame = d.openPath({
  segments: [d.linePathSegment({ start: d.point(-1, 10), end: d.point(81, 10) })],
})

const cases: readonly BooleanBenchmarkCase[] = [
  {
    name: 'union: overlapping rectangles and island',
    run: (engine) => engine.union(unionRectangles),
  },
  {
    name: 'union: overlapping frames with holes',
    run: (engine) => engine.union(overlappingFrames),
  },
  {
    name: 'subtract: bar through frame',
    run: (engine) => engine.subtract(barThroughFrame, rectangle(4, -1, 2, 12)),
  },
  {
    name: 'subtract: combined overlapping holes',
    run: (engine) => engine.subtract(square, combinedHoles),
  },
  {
    name: 'intersect: arc ring with half-plane',
    run: (engine) => engine.intersect(ring, halfPlane),
  },
  {
    name: 'contains: material point in frame',
    run: (engine) => engine.contains(containsFrame, containsPoint),
  },
  {
    name: 'clip: open line through cutout hole',
    run: (engine) => engine.clip(lineThroughHole, clippingRegion),
  },
  {
    name: 'clip: open arc at rectangle boundary',
    run: (engine) => engine.clip(clippedArc, arcClippingRegion),
  },
  {
    name: 'union: 4x4 overlapping rounded shapes',
    run: (engine) => engine.union(roundedGrid),
  },
  {
    name: 'subtract: rectangle with 4x4 hole grid',
    run: (engine) => engine.subtract(largeRectangle, combinedHolesGrid),
  },
  {
    name: 'intersect: combined 4x4 rounded shapes with rectangle',
    run: (engine) => engine.intersect(combinedRoundedGrid, gridClippingRectangle),
  },
  {
    name: 'contains: material point in 4x4-hole frame',
    run: (engine) => engine.contains(largeFrame, largeFramePoint),
  },
  {
    name: 'clip: open line through 4x4-hole frame',
    run: (engine) => engine.clip(lineThroughLargeFrame, largeFrameRegion),
  },
]

const options: BenchCompareOptions = {
  time: 1500,
  iterations: 100,
  warmupTime: 500,
  warmupIterations: 100,
  throws: true,
}

describe.each(cases)('$name', (benchmarkCase) => {
  it('compares equivalent results before timing', async ({ bench }) => {
    const [baselineEngine, ...otherEngines] = engines
    if (baselineEngine === undefined) {
      throw new Error('No benchmark engine is registered.')
    }

    const baselineOutcome = benchmarkCase.run(baselineEngine.engine)
    for (const engineCase of otherEngines) {
      expectEquivalentOutcome(baselineOutcome, benchmarkCase.run(engineCase.engine))
    }

    let lastOutcome: BooleanBenchmarkOutcome | undefined
    const registrations = engines.map((engineCase) => {
      return bench(engineCase.name, (): void => {
        lastOutcome = benchmarkCase.run(engineCase.engine)
      })
    })
    const results =
      registrations.length === 1
        ? new Map([[engines[0].name, await registrations[0].run(options)]])
        : await bench.compare(...registrations, options)

    expect(lastOutcome).toBeDefined()

    for (const { name } of engines) {
      const result = results.get(name)
      if (result === undefined) {
        throw new Error(`Benchmark results are missing for ${name}.`)
      }

      expect(result.latency.samplesCount).toBeGreaterThanOrEqual(100)
    }
  }, 600000)
})
