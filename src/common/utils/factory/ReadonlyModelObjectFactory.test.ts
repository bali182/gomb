import { describe, expect, it } from 'vitest'
import { EN } from '../../translations/en'
import { IdGenerator } from '../random/IdGenerator'
import { NameGenerator } from './NameGenerator'
import { ReadonlyModelObjectFactory } from './ReadonlyModelObjectFactory'

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN.defaultNames))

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
  const data = {
    name: 'EUR (fekvő)',
    width: 160,
    height: 82,
    topLeftRadius: 1,
    topRightRadius: 2,
    bottomLeftRadius: 3,
    bottomRightRadius: 4,
  }

  it('preserves explicit geometry and color and appends the number after orientation', () => {
    const forbiddenIds = new Set(['existing'])
    const forbiddenNames = new Set(['EUR (fekvő) 1', 'EUR (fekvő) 3'])
    const pocketItem = modelFactory.createPocketItem({ ...data, color: '#123456', forbiddenIds, forbiddenNames })
    expect(pocketItem).toEqual({
      ...data,
      type: 'pocket-item',
      id: expect.stringMatching(/^pocket-item-/),
      name: 'EUR (fekvő) 2',
      color: '#123456',
    })
    expect(forbiddenIds).toEqual(new Set(['existing']))
    expect(forbiddenNames).toEqual(new Set(['EUR (fekvő) 1', 'EUR (fekvő) 3']))
  })

  it('supports omitted exclusion sets and leaves absent color unset', () => {
    const pocketItem = modelFactory.createPocketItem(data)
    expect(pocketItem.name).toBe('EUR (fekvő) 1')
    expect(pocketItem).not.toHaveProperty('color')
    const next = modelFactory.createPocketItem({ ...data, name: 'Custom 7' })
    expect(next.name).toBe('Custom 8')
  })
})
