import { describe, expect, it } from 'vitest'
import { pocketItemTemplates } from '../../data/pocketItemTemplates'
import type { AddPocketItemParamsSchema } from '../../schemas/operations'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { addPocketItem } from './addPocketItem'
import { createBaseOperationParams } from './testUtils'

const params: AddPocketItemParamsSchema = {
  template: pocketItemTemplates.EUR,
  orientation: 'landscape',
  color: '#123456',
}
const existing: PocketItemSchema = {
  type: 'pocket-item',
  id: 'existing',
  name: 'EUR (landscape) 1',
  width: 160,
  height: 82,
  topLeftRadius: 0,
  topRightRadius: 0,
  bottomLeftRadius: 0,
  bottomRightRadius: 0,
  color: '#123456',
}

describe('addPocketItem', () => {
  it('creates an independent item from a template with an assembly-local unique name', () => {
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root' }),
      pocketItems: [existing],
      components: [d.frontPocket({ id: 'pocket', itemIds: ['existing'] })],
    })
    const snapshot = structuredClone(source)
    const { assembly: result, pocketItemId } = addPocketItem(createBaseOperationParams(source), params)
    const created = accessors
      .assembly(result)
      .pocketItem.pocketItems()
      .find((item) => item.id !== existing.id)!
    expect(pocketItemId).toBe(created.id)
    expect(created).toEqual({
      ...existing,
      id: expect.stringMatching(/^pocket-item-/),
      name: 'EUR (landscape) 2',
    })
    expect(result.pocketItems.existing).toBe(existing)
    expect(result.components).toBe(source.components)
    expect(accessors.assembly(result).component.frontPocket('pocket').itemIds).toEqual(['existing'])
    expect(source).toEqual(snapshot)
    const second = addPocketItem(createBaseOperationParams(result), params).assembly
    const items = accessors.assembly(second).pocketItem.pocketItems()
    expect(items.map((item) => item.name)).toEqual(['EUR (landscape) 1', 'EUR (landscape) 2', 'EUR (landscape) 3'])
    expect(new Set(items.map((item) => item.id)).size).toBe(3)
  })

  it('permits the same item name in another assembly and retains project color fallback', () => {
    const source = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })
    const other = d.assembly({ id: 'other', root: d.rootPanel({ id: 'other-root' }), pocketItems: [existing] })
    const base = createBaseOperationParams(source, {
      project: d.project({ id: 'project', subProjects: [source, other] }),
    })
    const result = addPocketItem(base, { ...params, color: undefined }).assembly
    const [created] = accessors.assembly(result).pocketItem.pocketItems()
    expect(created.name).toBe('EUR (landscape) 1')
    expect(created).not.toHaveProperty('color')
    expect(source.pocketItems).toEqual({})
    expect(other.pocketItems.existing).toBe(existing)
  })

  it('keeps the custom template size and uses only pocket item names when portrait is selected', () => {
    const renamedItem: PocketItemSchema = { ...existing, name: 'Saját kártya 99' }
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root', name: 'Assembly 500' }),
      pocketItems: [renamedItem],
    })
    const result = addPocketItem(createBaseOperationParams(source), {
      template: pocketItemTemplates.custom,
      orientation: 'portrait',
    }).assembly
    const created = accessors
      .assembly(result)
      .pocketItem.pocketItems()
      .find((item) => item.id !== existing.id)!
    expect(created).toEqual({
      id: expect.stringMatching(/^pocket-item-/),
      type: 'pocket-item',
      name: 'Custom 100',
      width: 100,
      height: 60,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
    })
    expect(source.pocketItems).toEqual({ existing: renamedItem })
  })
})
