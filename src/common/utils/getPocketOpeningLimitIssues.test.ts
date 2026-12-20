import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import type { NumericBoundSchema } from '../schemas/limits'
import type { RecessedPocketOpeningSchema, SlantedPocketOpeningSchema } from '../schemas/pocketOpening'
import { d } from '../testData'
import { getTranslation } from '../translations/getTranslation'
import { getPocketOpeningLimitIssues } from './getPocketOpeningLimitIssues'

const translation = getTranslation('en-GB')
const pocketA = d.frontPocket({ id: 'a', name: 'Pocket A' })
const pocketB = d.tPocket({ id: 'b', name: 'Pocket B' })
const pocketC = d.tPocket({ id: 'c', name: 'Pocket C' })
const opening: SlantedPocketOpeningSchema = {
  id: 'opening',
  name: 'Slanted opening',
  type: 'slanted',
  slantOffset: 25,
  slantSide: 'end',
}
const offsetMax: NumericBoundSchema = {
  value: new BigNumber(10),
  reason: 'slanted-pocket-opening-offset-exceeds-pocket',
  severity: 'warning',
}

describe('getPocketOpeningLimitIssues', () => {
  it('groups equal limits and lists the pockets for each distinct limit', () => {
    const pocketLimits = [
      { pocketName: pocketA.name, limits: { type: 'slanted', slantOffset: { max: offsetMax } } },
      {
        pocketName: pocketB.name,
        limits: { type: 'slanted', slantOffset: { max: { ...offsetMax, value: new BigNumber('10.00') } } },
      },
      {
        pocketName: pocketC.name,
        limits: { type: 'slanted', slantOffset: { max: { ...offsetMax, value: new BigNumber(20) } } },
      },
    ] as const

    expect(getPocketOpeningLimitIssues({ opening, pocketLimits, translation })).toEqual({
      slantOffset: [
        {
          severity: 'warning',
          message: 'The pocket shape limits the offset to 10 mm. (Pocket A, Pocket B)',
        },
        { severity: 'warning', message: 'The pocket shape limits the offset to 20 mm. (Pocket C)' },
      ],
    })
  })

  it('keeps exact limits separate even when they format to the same value', () => {
    const pocketLimits = [
      { pocketName: pocketA.name, limits: { type: 'slanted', slantOffset: { max: offsetMax } } },
      {
        pocketName: pocketB.name,
        limits: { type: 'slanted', slantOffset: { max: { ...offsetMax, value: new BigNumber('10.001') } } },
      },
    ] as const

    expect(getPocketOpeningLimitIssues({ opening, pocketLimits, translation }).slantOffset).toEqual([
      { severity: 'warning', message: 'The pocket shape limits the offset to 10 mm. (Pocket A)' },
      { severity: 'warning', message: 'The pocket shape limits the offset to 10 mm. (Pocket B)' },
    ])
  })

  it('reports both minimum and maximum violations and keeps fields, reasons and severities separate', () => {
    const recessed: RecessedPocketOpeningSchema = {
      id: 'recessed',
      name: 'Recessed opening',
      type: 'recessed',
      recessOuterInset: 25,
      recessInnerOffset: 0,
      recessDepth: 25,
      recessOuterRadius: 0,
      recessInnerRadius: 0,
    }
    const depthMax: NumericBoundSchema = {
      value: new BigNumber(10),
      reason: 'pocket-opening-depth',
      severity: 'warning',
    }
    const pocketLimits = [
      {
        pocketName: pocketA.name,
        limits: { type: 'recessed', recessDepth: { max: depthMax }, recessOuterInset: { max: depthMax } },
      },
      {
        pocketName: pocketB.name,
        limits: { type: 'recessed', recessDepth: { max: { ...depthMax, severity: 'error' } } },
      },
      {
        pocketName: pocketC.name,
        limits: { type: 'recessed', recessDepth: { max: { ...depthMax, reason: 'pocket-opening-boundary' } } },
      },
      {
        pocketName: 'Pocket D',
        limits: { type: 'recessed', recessDepth: { min: { ...depthMax, value: new BigNumber(30) } } },
      },
    ] as const

    const issues = getPocketOpeningLimitIssues({ opening: recessed, pocketLimits, translation })
    expect(issues.recessDepth).toEqual([
      { severity: 'error', message: expect.stringContaining('Pocket B') },
      { severity: 'warning', message: expect.stringContaining('10 mm. (Pocket A)') },
      { severity: 'warning', message: expect.stringContaining('10 mm. (Pocket C)') },
      { severity: 'warning', message: expect.stringContaining('30 mm. (Pocket D)') },
    ])
    expect(issues.recessOuterInset).toEqual([{ severity: 'warning', message: expect.stringContaining('Pocket A') }])
    expect(issues.recessInnerOffset).toBeUndefined()
  })

  it('omits empty, mismatched and satisfied limits', () => {
    expect(getPocketOpeningLimitIssues({ opening, pocketLimits: [], translation })).toEqual({})
    expect(
      getPocketOpeningLimitIssues({
        opening: { ...opening, slantOffset: 10 },
        pocketLimits: [
          { pocketName: pocketA.name, limits: { type: 'slanted', slantOffset: { max: offsetMax } } },
          { pocketName: pocketB.name, limits: { type: 'recessed' } },
        ],
        translation,
      }),
    ).toEqual({})
  })
})
