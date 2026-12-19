import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { ZERO_CORNER_RADIUS } from '../../constants/layout'
import { defaultStitchingSettings } from '../../defaultStates'
import type { PocketOrientationSchema } from '../../schemas/components'
import type { ComputedTPocketSchema } from '../../schemas/computed'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { ResolvedTPocketStitchLineSchema } from '../../schemas/stitching'
import { d } from '../../testData'
import { isDefined } from '../../utils/isDefined'
import { createPocketCalculator } from '../pockets/createPocketCalculator'
import { calculateTPocketStitchHoles } from './calculateTPocketStitchHoles'
import { calculateTPocketStitchLine } from './calculateTPocketStitchLine'

const createFixture = (opening: PocketOpeningSchema, orientation: PocketOrientationSchema = 'up') => {
  const vertical = orientation === 'up' || orientation === 'down'
  const cluster = d.pocketCluster({
    id: 'cluster',
    orientation,
    pocketStep: 20,
  })
  const source = d.tPocket({ id: 't', openingId: opening.id, tPocketTabWidth: 10, tPocketTaper: 35 })
  const rect = {
    x: new BigNumber(0),
    y: new BigNumber(0),
    width: new BigNumber(vertical ? 100 : 90),
    height: new BigNumber(vertical ? 90 : 100),
  }
  const calculator = createPocketCalculator(source, cluster, opening, rect, ZERO_CORNER_RADIUS)
  const pocket: ComputedTPocketSchema = {
    children: [],
    componentId: source.id,
    type: 'computed-t-pocket',
    items: [],
    boundingRect: rect,
    cornerRadius: ZERO_CORNER_RADIUS,
    path: calculator.getTPocketPath(),
    openingPath: calculator.getPlacedPocketOpeningPath(),
  }
  const stitchLine: ResolvedTPocketStitchLineSchema = {
    ...defaultStitchingSettings,
    ...d.tPocketStitchLine({
      id: 'stitch',
      targetId: cluster.id,
      targetType: 'component',
      stitchMargin: 15,
      startOffset: 0,
      endOffset: 0,
    }),
  }
  return { cluster, pocket, stitchLine, source }
}

describe('calculateTPocketStitchLine', () => {
  it('intersects the tapered edges at the actual stitch margin', () => {
    const { cluster, pocket, stitchLine } = createFixture({ id: 'opening', name: 'Opening', type: 'straight' })
    const result = calculateTPocketStitchLine(stitchLine, cluster, pocket)
    expect(result?.line.start.x.toNumber()).toBeCloseTo(10 + (25 * 55) / 70, 9)
    expect(result?.line.end.x.toNumber()).toBeCloseTo(90 - (25 * 55) / 70, 9)
    expect(result?.line.start.y.toNumber()).toBe(75)
    expect(result?.line.end.y.toNumber()).toBe(75)
  })

  it.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])(
    'follows slanted shoulders facing %s and retains offset signs',
    (orientation) => {
      const { cluster, pocket, stitchLine } = createFixture(
        { id: 'opening', name: 'Opening', type: 'slanted', slantOffset: 15, slantSide: 'end' },
        orientation,
      )
      const left = 10 + (25 * (75 - 21.5)) / (90 - 21.5)
      const right = 90 - (25 * (75 - 33.5)) / (90 - 33.5)
      const expected: Record<PocketOrientationSchema, number[]> = {
        up: [left, 75, right, 75],
        right: [15, left, 15, right],
        down: [100 - right, 15, 100 - left, 15],
        left: [75, 100 - right, 75, 100 - left],
      }
      const result = calculateTPocketStitchLine(stitchLine, cluster, pocket)
      const actual = [
        result?.line.start.x.toNumber(),
        result?.line.start.y.toNumber(),
        result?.line.end.x.toNumber(),
        result?.line.end.y.toNumber(),
      ]
      actual.forEach((value, index) => expect(value).toBeCloseTo(expected[orientation][index], 9))
      const offset = calculateTPocketStitchLine({ ...stitchLine, startOffset: 2, endOffset: 3 }, cluster, pocket)
      const axis = orientation === 'up' || orientation === 'down' ? 'x' : 'y'
      expect(offset?.line.start[axis].toNumber()).toBeCloseTo((result?.line.start[axis].toNumber() ?? 0) - 2, 9)
      expect(offset?.line.end[axis].toNumber()).toBeCloseTo((result?.line.end[axis].toNumber() ?? 0) + 3, 9)
    },
  )

  it.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])(
    'applies offsets at the punching start and end facing %s',
    (orientation) => {
      const { cluster, pocket, stitchLine } = createFixture(
        { id: 'opening', name: 'Opening', type: 'straight' },
        orientation,
      )
      const original = calculateTPocketStitchLine(stitchLine, cluster, pocket)
      if (!isDefined(original)) {
        throw new Error('Expected a stitch span')
      }
      const axis = orientation === 'up' || orientation === 'down' ? 'x' : 'y'
      for (const stitchDirection of ['start-to-end', 'end-to-start'] as const) {
        for (const startOffset of [-2, 2]) {
          const directed = { ...stitchLine, stitchDirection, startOffset, endOffset: -3 }
          const result = calculateTPocketStitchLine(directed, cluster, pocket)
          if (!isDefined(result)) {
            throw new Error('Expected an offset stitch span')
          }
          const reversed = stitchDirection === 'end-to-start'
          expect(result.line.start[axis].toNumber()).toBeCloseTo(
            original.line.start[axis].toNumber() - (reversed ? -3 : startOffset),
            9,
          )
          expect(result.line.end[axis].toNumber()).toBeCloseTo(
            original.line.end[axis].toNumber() + (reversed ? startOffset : -3),
            9,
          )
          const holes = calculateTPocketStitchHoles(directed, result.line)
          expect(holes[0].center).toEqual(reversed ? result.line.end : result.line.start)
        }
      }
    },
  )

  it('mirrors the stitch endpoints with the slanted side', () => {
    const end = createFixture({ id: 'opening', name: 'Opening', type: 'slanted', slantOffset: 15, slantSide: 'end' })
    const start = createFixture({
      id: 'opening',
      name: 'Opening',
      type: 'slanted',
      slantOffset: 15,
      slantSide: 'start',
    })
    const first = calculateTPocketStitchLine(end.stitchLine, end.cluster, end.pocket)
    const second = calculateTPocketStitchLine(start.stitchLine, start.cluster, start.pocket)
    expect(second?.line.start.x.toNumber()).toBeCloseTo(100 - (first?.line.end.x.toNumber() ?? 0), 9)
    expect(second?.line.end.x.toNumber()).toBeCloseTo(100 - (first?.line.start.x.toNumber() ?? 0), 9)
  })

  it('handles vertex hits once and skips a missing or collapsed stitch span', () => {
    const { cluster, pocket, stitchLine } = createFixture({ id: 'opening', name: 'Opening', type: 'straight' })
    const atBottom = calculateTPocketStitchLine({ ...stitchLine, stitchMargin: 0 }, cluster, pocket)
    expect(atBottom?.line.start.x.toNumber()).toBe(35)
    expect(atBottom?.line.end.x.toNumber()).toBe(65)
    expect(calculateTPocketStitchLine({ ...stitchLine, stitchMargin: 100 }, cluster, pocket)).toBeUndefined()
    const empty = {
      ...pocket,
      path: { commands: [] },
      boundingRect: { ...pocket.boundingRect, width: new BigNumber(0) },
    }
    expect(calculateTPocketStitchLine(stitchLine, cluster, empty)).toBeUndefined()
    const triangle = createFixture({ id: 'opening', name: 'Opening', type: 'straight' })
    const pointedCluster = triangle.cluster
    const pointedSource = { ...triangle.source, tPocketTaper: 50 }
    const pointed = {
      ...triangle.pocket,
      path: createPocketCalculator(
        pointedSource,
        pointedCluster,
        { id: 'straight', name: 'Straight', type: 'straight' },
        triangle.pocket.boundingRect,
        ZERO_CORNER_RADIUS,
      ).getTPocketPath(),
    }
    expect(calculateTPocketStitchLine({ ...stitchLine, stitchMargin: 0 }, pointedCluster, pointed)).toBeUndefined()
  })
})
