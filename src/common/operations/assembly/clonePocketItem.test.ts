import { describe, expect, it } from 'vitest'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { clonePocketItem } from './clonePocketItem'
import { createBaseOperationParams } from './testUtils'

const item: PocketItemSchema = {
  type: 'pocket-item',
  id: 'item',
  name: 'Card 1',
  width: 85.6,
  height: 53.98,
  topLeftRadius: 2,
  topRightRadius: 3,
  bottomLeftRadius: 4,
  bottomRightRadius: 5,
  color: '#123456',
}

const fixture = () =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    components: [d.frontPocket({ id: 'front', itemIds: [item.id] }), d.tPocket({ id: 'back', itemIds: [item.id] })],
    pocketItems: [item, { ...item, id: 'other', name: 'Card 2' }],
  })

describe('clonePocketItem', () => {
  it('copies the item under a free assembly ID and a unique name without changing pocket references', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const { assembly: result, pocketItemId } = clonePocketItem(createBaseOperationParams(source), { id: item.id })
    const sourceIds = getAssemblyIds(source)
    const accessor = accessors.assembly(result)
    const copies = accessor.pocketItem.pocketItems().filter((candidate) => !sourceIds.has(candidate.id))

    expect(copies).toHaveLength(1)
    expect(pocketItemId).toBe(copies[0].id)
    expect(copies[0]).toEqual({ ...item, id: expect.stringMatching(/^pocket-item-/), name: 'Card 3' })
    expect(accessor.pocketItem.byId(item.id)).toBe(item)
    expect(result.components).toBe(source.components)
    expect(accessor.component.frontPocket('front').itemIds).toEqual([item.id])
    expect(accessor.component.tPocket('back').itemIds).toEqual([item.id])
    expect(source).toEqual(snapshot)
  })

  it('returns the original assembly when the source item is missing', () => {
    const source = fixture()
    expect(clonePocketItem(createBaseOperationParams(source), { id: 'missing' }).assembly).toBe(source)
  })
})
