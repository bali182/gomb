import { describe, expect, it } from 'vitest'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { deletePocketItem } from './deletePocketItem'
import { createBaseOperationParams } from './testUtils'

const pocketItem: PocketItemSchema = {
  type: 'pocket-item',
  id: 'shared',
  name: 'Item',
  width: 30,
  height: 20,
  topLeftRadius: 0,
  topRightRadius: 0,
  bottomLeftRadius: 0,
  bottomRightRadius: 0,
}
const fixture = () =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.tPocket({ id: 'a', itemIds: ['first', 'shared', 'last'] }),
      d.frontPocket({ id: 'b', itemIds: ['shared'] }),
      d.tPocket({ id: 'untouched', itemIds: ['last', 'first'] }),
      d.panel({ id: 'panel' }),
    ],
    pocketItems: [
      pocketItem,
      { ...pocketItem, id: 'first', name: 'First' },
      { ...pocketItem, id: 'last', name: 'Last' },
    ],
  })

describe('deletePocketItem', () => {
  it('removes all referencing pocket entries while preserving order and unrelated objects', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const {
      assembly: result,
      pocketItemId,
      componentIds,
    } = deletePocketItem(createBaseOperationParams(source), {
      id: 'shared',
    })
    expect(pocketItemId).toBe('shared')
    expect(componentIds).toEqual(['a', 'b'])
    const accessor = accessors.assembly(result)
    expect(accessor.optional.pocketItem.byId('shared')).toBeUndefined()
    expect(accessor.component.tPocket('a').itemIds).toEqual(['first', 'last'])
    expect(accessor.component.frontPocket('b').itemIds).toEqual([])
    expect(result.components.untouched).toBe(source.components.untouched)
    expect(result.components.panel).toBe(source.components.panel)
    expect(result.pocketItems.first).toBe(source.pocketItems.first)
    expect(result.pocketItems.last).toBe(source.pocketItems.last)
    expect(result.bindings).toBe(source.bindings)
    expect(source).toEqual(snapshot)
  })

  it('deletes an unreferenced item without copying components', () => {
    const source = fixture()
    const result = deletePocketItem(createBaseOperationParams(source), { id: 'unused' }).assembly
    expect(result).toBe(source)
    const withUnused = { ...source, pocketItems: { ...source.pocketItems, unused: { ...pocketItem, id: 'unused' } } }
    const deleted = deletePocketItem(createBaseOperationParams(withUnused), { id: 'unused' }).assembly
    expect(deleted.components).toBe(withUnused.components)
    expect(deleted.pocketItems).toEqual(source.pocketItems)
  })
})
