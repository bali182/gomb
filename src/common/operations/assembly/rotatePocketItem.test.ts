import { describe, expect, it } from 'vitest'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { AssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { HU } from '../../translations/hu'
import { accessors } from '../../utils/accessors'
import { rotatePocketItem } from './rotatePocketItem'
import { createBaseOperationParams } from './testUtils'

const item: PocketItemSchema = {
  id: 'item',
  type: 'pocket-item',
  name: 'Card (landscape) 7',
  width: 90,
  height: 50,
  topLeftRadius: 2,
  topRightRadius: 3,
  bottomLeftRadius: 4,
  bottomRightRadius: 5,
  color: '#123456',
}

const fixture = (pocketItem: PocketItemSchema = item, otherName: string = 'Other card'): AssemblySchema =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    components: [d.frontPocket({ id: 'front', itemIds: [item.id] }), d.tPocket({ id: 'back', itemIds: [item.id] })],
    pocketItems: [pocketItem, { ...item, id: 'other', name: otherName }],
    bindings: {
      size: {
        id: 'size',
        type: 'equal-binding',
        fields: [
          { id: 'item-width', type: 'pocket-item-binding-field', modelId: item.id, field: 'width' },
          { id: 'other-height', type: 'pocket-item-binding-field', modelId: 'other', field: 'height' },
        ],
      },
    },
  })

describe('rotatePocketItem', () => {
  it('swaps the dimensions and keeps the ID, radii, color, bindings and pocket references', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const { assembly: result, pocketItemId } = rotatePocketItem(createBaseOperationParams(source), { id: item.id })
    expect(pocketItemId).toBe(item.id)
    const accessor = accessors.assembly(result)

    expect(accessor.pocketItem.byId(item.id)).toEqual({ ...item, width: 50, height: 90, name: 'Card (portrait) 7' })
    expect(accessor.pocketItem.byId('other')).toBe(accessors.assembly(source).pocketItem.byId('other'))
    expect(result.bindings).toBe(source.bindings)
    expect(result.components).toBe(source.components)
    expect(accessor.component.frontPocket('front').itemIds).toEqual([item.id])
    expect(accessor.component.tPocket('back').itemIds).toEqual([item.id])
    expect(source).toEqual(snapshot)
  })

  it.each([
    { name: 'Euró (ÁLLÓ) 7', width: 50, height: 90, t: HU, expected: 'Euró (fekvő) 7' },
    { name: 'Euró (fekvő)', width: 50, height: 90, t: HU, expected: 'Euró (fekvő)' },
    { name: 'Card (portrait) 7', width: 90, height: 50, t: EN, expected: 'Card (portrait) 7' },
    { name: 'Card (portrait)', width: 50, height: 50, t: EN, expected: 'Card (landscape)' },
    { name: 'Euró (fekvő) 7', width: 50, height: 50, t: HU, expected: 'Euró (álló) 7' },
    { name: 'Euró (álló) 7', width: 50, height: 90, t: EN, expected: 'Euró (álló) 7' },
    { name: 'Saját kártya 7', width: 90, height: 50, t: HU, expected: 'Saját kártya 7' },
    { name: 'Card (landscape) spare', width: 90, height: 50, t: EN, expected: 'Card (landscape) spare' },
  ])('uses the name $expected for $name with dimensions $width × $height', ({ name, width, height, t, expected }) => {
    const source = fixture({ ...item, name, width, height })
    const result = rotatePocketItem(createBaseOperationParams(source, { t }), { id: item.id }).assembly

    expect(accessors.assembly(result).pocketItem.byId(item.id)).toEqual({
      ...item,
      width: height,
      height: width,
      name: expected,
    })
  })

  it.each([
    { originalName: 'Card (landscape) 7', takenName: 'Card (portrait) 7', expected: 'Card (portrait) 8' },
    { originalName: 'Card (landscape)', takenName: 'Card (portrait)', expected: 'Card (portrait) 1' },
  ])('uses $expected when $takenName is taken', ({ originalName, takenName, expected }) => {
    const source = fixture({ ...item, name: originalName }, takenName)
    const result = rotatePocketItem(createBaseOperationParams(source), { id: item.id }).assembly

    expect(accessors.assembly(result).pocketItem.byId(item.id).name).toBe(expected)
  })

  it('returns the original assembly when the item is missing', () => {
    const source = fixture()
    expect(rotatePocketItem(createBaseOperationParams(source), { id: 'missing' }).assembly).toBe(source)
  })

  it('returns the original assembly when equal dimensions and a plain name produce no change', () => {
    const source = fixture({ ...item, name: 'Custom', width: 50, height: 50 })
    expect(rotatePocketItem(createBaseOperationParams(source), { id: item.id }).assembly).toBe(source)
  })
})
