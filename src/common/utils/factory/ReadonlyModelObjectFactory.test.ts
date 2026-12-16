import { describe, expect, it } from 'vitest'
import { pocketItemTemplates } from '../../data/pocketItemTemplates'
import type { PocketItemTemplateSchema } from '../../schemas/pocketItemTemplate'
import { EN } from '../../translations/en'
import { IdGenerator } from '../random/IdGenerator'
import { NameGenerator } from './NameGenerator'
import { ReadonlyModelObjectFactory } from './ReadonlyModelObjectFactory'

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN))

describe('createPocketOpening', () => {
  it('creates straight openings without shape parameters', () => {
    expect(modelFactory.createPocketOpening({ type: 'straight' })).toMatchObject({
      type: 'straight',
    })
  })

  it('initializes recessed opening dimensions and radii', () => {
    expect(modelFactory.createPocketOpening({ type: 'recessed' })).toMatchObject({
      type: 'recessed',

      recessOuterInset: 15,
      recessInnerOffset: 15,
      recessDepth: 10,
      recessOuterRadius: 10,
      recessInnerRadius: 10,
    })
  })

  it('initializes the slanted opening side and offset', () => {
    expect(modelFactory.createPocketOpening({ type: 'slanted' })).toMatchObject({
      type: 'slanted',

      slantOffset: 15,
      slantSide: 'start',
    })
  })

  it('initializes optical illusion direction, insets and radii', () => {
    expect(modelFactory.createPocketOpening({ type: 'optical-illusion' })).toMatchObject({
      type: 'optical-illusion',

      illusionSide: 'start',
      illusionStartInset: 10,
      illusionEndInset: 10,
      illusionLeadingRadius: 0,
      illusionTrailingRadius: 0,
    })
  })
})

describe('pocket contents defaults', () => {
  it('creates independent empty content lists for each pocket', () => {
    const first = modelFactory.createFrontPocket({ openingId: 'opening' })
    const second = modelFactory.createFrontPocket({ openingId: 'opening' })
    const third = modelFactory.createTPocket({ openingId: 'opening' })
    const fourth = modelFactory.createTPocket({ openingId: 'opening' })
    expect(first.itemIds).toEqual([])
    expect(third.itemIds).toEqual([])
    expect(first.itemIds).not.toBe(second.itemIds)
    expect(third.itemIds).not.toBe(fourth.itemIds)
    first.itemIds.push('item')
    third.itemIds.push('other')
    expect(second.itemIds).toEqual([])
    expect(fourth.itemIds).toEqual([])
  })
})

describe('createPocketItem', () => {
  const template: PocketItemTemplateSchema = {
    ...pocketItemTemplates.EUR,
    topLeftRadius: 1,
    topRightRadius: 2,
    bottomLeftRadius: 3,
    bottomRightRadius: 4,
  }

  it('preserves template radii and color and appends the number after orientation', () => {
    const forbiddenIds = new Set(['existing'])
    const forbiddenNames = new Set(['EUR (landscape) 1', 'EUR (landscape) 3'])
    const snapshot = structuredClone(template)
    const pocketItem = modelFactory.createPocketItem({
      template,
      orientation: 'landscape',
      color: '#123456',
      forbiddenIds,
      forbiddenNames,
    })
    expect(pocketItem).toEqual({
      type: 'pocket-item',
      id: expect.stringMatching(/^pocket-item-/),
      name: 'EUR (landscape) 4',
      width: 160,
      height: 82,
      topLeftRadius: 1,
      topRightRadius: 2,
      bottomLeftRadius: 3,
      bottomRightRadius: 4,
      color: '#123456',
    })
    expect(template).toEqual(snapshot)
    expect(forbiddenIds).toEqual(new Set(['existing']))
    expect(forbiddenNames).toEqual(new Set(['EUR (landscape) 1', 'EUR (landscape) 3']))
  })

  describe('template geometry', () => {
    it.each([
      ['ID-1', 'landscape', 85.6, 53.98, 3.18, 'ID-1 (landscape) 1'],
      ['ID-1', 'portrait', 53.98, 85.6, 3.18, 'ID-1 (portrait) 1'],
      ['EUR', 'landscape', 160, 82, 0, 'EUR (landscape) 1'],
      ['EUR', 'portrait', 82, 160, 0, 'EUR (portrait) 1'],
      ['custom', 'landscape', 100, 60, 0, 'Custom 1'],
      ['custom', 'portrait', 100, 60, 0, 'Custom 1'],
    ] as const)(
      'creates %s %s without retaining template references',
      (templateId, orientation, width, height, radius, name) => {
        const template = pocketItemTemplates[templateId]
        const snapshot = structuredClone(template)
        const pocketItem = modelFactory.createPocketItem({ template, orientation })
        expect(pocketItem).toEqual({
          type: 'pocket-item',
          id: expect.stringMatching(/^pocket-item-/),
          name,
          width,
          height,
          topLeftRadius: radius,
          topRightRadius: radius,
          bottomLeftRadius: radius,
          bottomRightRadius: radius,
        })
        pocketItem.width += 1
        expect(template).toEqual(snapshot)
      },
    )
  })

  it('copies the same four template radii when creating a portrait item', () => {
    const pocketItem = modelFactory.createPocketItem({ template, orientation: 'portrait' })
    expect(pocketItem).toMatchObject({
      width: 82,
      height: 160,
      topLeftRadius: 1,
      topRightRadius: 2,
      bottomLeftRadius: 3,
      bottomRightRadius: 4,
    })
  })
})
