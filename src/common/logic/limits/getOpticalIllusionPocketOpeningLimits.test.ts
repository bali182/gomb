import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import { narrowers } from '../../utils/narrowers'

import { POSITION_EPSILON, ZERO_CORNER_RADIUS } from '../../constants/layout'
import { defaultOpticalIllusionPocketOpening } from '../../defaultStates'
import type { ComputedTPocketSchema } from '../../schemas/computed'
import type { OpticalIllusionPocketOpeningSchema } from '../../schemas/pocketOpening'
import { d } from '../../testData'
import { getAdjustedPocketOpening } from '../getAdjustedPocketOpening'
import { getPathSegments } from '../pathSegments'
import { OpticalIllusionPocketCalculator } from '../pockets/OpticalIllusionPocketCalculator'
import { getOpticalIllusionPocketOpeningLimits } from './getOpticalIllusionPocketOpeningLimits'

const pocket = d.tPocket({ id: 't' })
const cluster = d.pocketCluster({ id: 'cluster', children: ['t'], pocketStep: 20 })
const computed: ComputedTPocketSchema = {
  type: 'computed-t-pocket',
  items: [],
  componentId: 't',
  children: [],
  path: { commands: [] },
  openingPath: { commands: [] },
  boundingRect: { x: new BigNumber(0), y: new BigNumber(0), width: new BigNumber(100), height: new BigNumber(80) },
  cornerRadius: ZERO_CORNER_RADIUS,
}
const getLimits = (fields: Partial<OpticalIllusionPocketOpeningSchema> = {}) => {
  const opening: OpticalIllusionPocketOpeningSchema = {
    type: 'optical-illusion',
    id: 'opening',
    name: 'Opening',
    ...defaultOpticalIllusionPocketOpening,
    ...fields,
  }
  const limits = getOpticalIllusionPocketOpeningLimits(opening, pocket, cluster, computed)
  return { opening, limits, adjusted: getAdjustedPocketOpening(opening, limits) }
}

describe('getOpticalIllusionPocketOpeningLimits', () => {
  it.each([
    [70, 20, 70, 20],
    [70, 40, 60 - POSITION_EPSILON, 40],
    [40, 70, 40, 60 - POSITION_EPSILON],
    [70, 80, 50 - POSITION_EPSILON / 2, 50 - POSITION_EPSILON / 2],
    [0, 100, 0, 100 - POSITION_EPSILON],
  ])('shares width for inset pair %s / %s', (startInset, endInset, start, end) => {
    const { opening, adjusted } = getLimits({ illusionStartInset: startInset, illusionEndInset: endInset })
    if (!narrowers.is.opticalIllusionPocketOpening(adjusted)) {
      throw new Error('Wrong opening')
    }
    expect(adjusted.illusionStartInset).toBeCloseTo(start, 12)
    expect(adjusted.illusionEndInset).toBeCloseTo(end, 12)
    expect(opening).toMatchObject({ illusionStartInset: startInset, illusionEndInset: endInset })
  })

  it.each([1, 2, 6])('reserves horizontal run for each of %s pockets', (count) => {
    const opening: OpticalIllusionPocketOpeningSchema = {
      type: 'optical-illusion',
      id: 'opening',
      name: 'Opening',
      ...defaultOpticalIllusionPocketOpening,
      illusionStartInset: 100,
      illusionEndInset: 100,
    }
    const populated = { ...cluster, children: ['t', ...Array.from({ length: count - 1 }, (_, index) => `t-${index}`)] }
    const limits = getOpticalIllusionPocketOpeningLimits(opening, pocket, populated, computed)
    const adjusted = getAdjustedPocketOpening(opening, limits)
    if (!narrowers.is.opticalIllusionPocketOpening(adjusted)) {
      throw new Error('Wrong opening')
    }
    const run = computed.boundingRect.width
      .minus(adjusted.illusionStartInset)
      .minus(adjusted.illusionEndInset)
      .dividedBy(count)
    expect(run.gt(0)).toBe(true)
    expect(run.toNumber()).toBeCloseTo(POSITION_EPSILON, 12)
  })

  it('limits R at a 45-degree corner using its 2 mm leading section', () => {
    const { limits } = getLimits({ illusionStartInset: 2, illusionEndInset: 78, illusionLeadingRadius: 10 })
    expect(limits.illusionLeadingRadius?.max?.value.toNumber()).toBeCloseTo(2 / Math.tan(Math.PI / 8), 10)
    expect(limits.illusionLeadingRadius?.max?.reason).toBe(
      'optical-illusion-pocket-opening-radius-exceeds-leading-length',
    )
  })

  it('shares the diagonal by halves when both requested radii exceed half its length', () => {
    const { limits, adjusted } = getLimits({
      illusionStartInset: 40,
      illusionEndInset: 40,
      illusionLeadingRadius: 100,
      illusionTrailingRadius: 100,
    })
    const expected = Math.hypot(20, 20) / 2 / Math.tan(Math.PI / 8)
    expect(limits.illusionLeadingRadius?.max?.value.toNumber()).toBeCloseTo(expected, 10)
    expect(limits.illusionTrailingRadius?.max?.value.toNumber()).toBeCloseTo(expected, 10)
    expect(limits.illusionLeadingRadius?.max?.reason).toBe('optical-illusion-pocket-opening-radii-share-slanted-length')
    if (!narrowers.is.opticalIllusionPocketOpening(adjusted)) {
      throw new Error('Wrong opening')
    }
    const path = new OpticalIllusionPocketCalculator(
      pocket,
      cluster,
      adjusted,
      computed.boundingRect,
      ZERO_CORNER_RADIUS,
    ).getPocketOpeningPath()
    const segments = getPathSegments(path)
    expect(segments.filter(narrowers.path.is.arcSegment)).toHaveLength(2)
    expect(
      segments.some((segment) => narrowers.path.is.lineSegment(segment) && !segment.start.y.eq(segment.end.y)),
    ).toBe(false)
  })

  it('preserves the smaller rounding when only the other one must yield', () => {
    const { limits } = getLimits({
      illusionStartInset: 40,
      illusionEndInset: 40,
      illusionLeadingRadius: 100,
      illusionTrailingRadius: 5,
    })
    const expected = Math.hypot(20, 20) / Math.tan(Math.PI / 8) - 5
    expect(limits.illusionLeadingRadius?.max?.value.toNumber()).toBeCloseTo(expected, 10)
  })

  it('disables the corresponding radius when a straight section vanishes', () => {
    const { adjusted } = getLimits({
      illusionStartInset: 0,
      illusionEndInset: 0,
      illusionLeadingRadius: 20,
      illusionTrailingRadius: 20,
    })
    expect(adjusted).toMatchObject({ illusionLeadingRadius: 0, illusionTrailingRadius: 0 })
  })
})
