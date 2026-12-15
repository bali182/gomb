import { describe, expect, it } from 'vitest'
import type { AddPocketItemParamsSchema } from '../../schemas/operations'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { addPocketItem } from './addPocketItem'
import { createBaseOperationParams } from './testUtils'

const params: AddPocketItemParamsSchema = {
  name: 'EUR (fekvő)',
  width: 160,
  height: 82,
  topLeftRadius: 1,
  topRightRadius: 2,
  bottomLeftRadius: 3,
  bottomRightRadius: 4,
  color: '#123456',
}
const existing: PocketItemSchema = { ...params, type: 'pocket-item', id: 'existing', name: 'EUR (fekvő) 1' }

describe('addPocketItem', () => {
  it('creates an independent item with explicit fields and an assembly-local unique name', () => {
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root' }),
      pocketItems: [existing],
      components: [d.frontPocket({ id: 'pocket', itemIds: ['existing'] })],
    })
    const snapshot = structuredClone(source)
    const result = addPocketItem(createBaseOperationParams(source), params)
    const created = accessors
      .assembly(result)
      .pocketItem.pocketItems()
      .find((item) => item.id !== existing.id)!
    expect(created).toEqual({
      ...params,
      type: 'pocket-item',
      id: expect.stringMatching(/^pocket-item-/),
      name: 'EUR (fekvő) 2',
    })
    expect(result.pocketItems.existing).toBe(existing)
    expect(result.components).toBe(source.components)
    expect(accessors.assembly(result).component.frontPocket('pocket').itemIds).toEqual(['existing'])
    expect(source).toEqual(snapshot)
    const second = addPocketItem(createBaseOperationParams(result), params)
    const items = accessors.assembly(second).pocketItem.pocketItems()
    expect(items.map((item) => item.name)).toEqual(['EUR (fekvő) 1', 'EUR (fekvő) 2', 'EUR (fekvő) 3'])
    expect(new Set(items.map((item) => item.id)).size).toBe(3)
  })

  it('permits the same item name in another assembly and retains project color fallback', () => {
    const source = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })
    const other = d.assembly({ id: 'other', root: d.rootPanel({ id: 'other-root' }), pocketItems: [existing] })
    const base = createBaseOperationParams(source, {
      project: d.project({ id: 'project', subProjects: [source, other] }),
    })
    const result = addPocketItem(base, { ...params, color: undefined })
    const [created] = accessors.assembly(result).pocketItem.pocketItems()
    expect(created.name).toBe('EUR (fekvő) 1')
    expect(created).not.toHaveProperty('color')
    expect(source.pocketItems).toEqual({})
    expect(other.pocketItems.existing).toBe(existing)
  })
})
