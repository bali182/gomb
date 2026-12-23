import { describe, expect, it } from 'vitest'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { insertPocketItem } from './insertPocketItem'
import { createBaseOperationParams } from './testUtils'

const fixture = () =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.frontPocket({ id: 'front', itemIds: ['first', 'last'], children: ['guide'] }),
      d.tPocket({ id: 'back', itemIds: ['shared'] }),
      d.panel({ id: 'panel', children: ['cluster'] }),
      d.pocketCluster({ id: 'cluster', children: ['front', 'target-t'] }),
      d.tPocket({ id: 'target-t', itemIds: ['last'] }),
      d.guide({ id: 'guide', children: ['nested-cluster'] }),
      d.pocketCluster({ id: 'nested-cluster', children: ['nested-front', 'nested-t'] }),
      d.frontPocket({ id: 'nested-front', itemIds: ['last', 'shared'] }),
      d.tPocket({ id: 'nested-t', itemIds: ['last'] }),
      d.panel({ id: 'empty' }),
    ],
    pocketItems: ['first', 'last', 'shared'].map(
      (id): PocketItemSchema => ({
        type: 'pocket-item',
        id,
        name: id,
        width: 30,
        height: 20,
        topLeftRadius: 0,
        topRightRadius: 0,
        bottomLeftRadius: 0,
        bottomRightRadius: 0,
      }),
    ),
  })

describe('insertPocketItem', () => {
  it('inserts before another item while keeping the reference in the other pocket', () => {
    const source = fixture()
    const result = insertPocketItem(createBaseOperationParams(source), {
      id: 'shared',
      componentId: 'front',
      beforeItemId: 'last',
    }).assembly
    expect(accessors.assembly(result).component.frontPocket('front').itemIds).toEqual(['first', 'shared', 'last'])
    expect(result.components.back).toBe(source.components.back)
    expect(result.pocketItems).toBe(source.pocketItems)
    expect(accessors.assembly(source).component.frontPocket('front').itemIds).toEqual(['first', 'last'])
  })

  it('appends when no item is specified as an insertion point', () => {
    const result = insertPocketItem(createBaseOperationParams(fixture()), {
      id: 'shared',
      componentId: 'front',
    }).assembly
    expect(accessors.assembly(result).component.frontPocket('front').itemIds).toEqual(['first', 'last', 'shared'])
  })

  it('moves an existing reference to the requested point without duplicating it', () => {
    const result = insertPocketItem(createBaseOperationParams(fixture()), {
      id: 'last',
      componentId: 'front',
      beforeItemId: 'first',
    }).assembly
    expect(accessors.assembly(result).component.frontPocket('front').itemIds).toEqual(['last', 'first'])
  })

  it('appends or reorders the item in every descendant pocket while preserving unrelated pockets', () => {
    const source = fixture()
    const {
      assembly: result,
      pocketItemId,
      componentIds,
    } = insertPocketItem(createBaseOperationParams(source), {
      id: 'last',
      componentId: 'panel',
      beforeItemId: 'shared',
    })
    expect(pocketItemId).toBe('last')
    expect(componentIds).toEqual(['nested-front'])
    const accessor = accessors.assembly(result)
    expect(accessor.component.pocket('front').itemIds).toEqual(['first', 'last'])
    expect(accessor.component.pocket('nested-front').itemIds).toEqual(['shared', 'last'])
    expect(result.components.front).toBe(source.components.front)
    expect(result.components['target-t']).toBe(source.components['target-t'])
    expect(result.components.back).toBe(source.components.back)
    expect(result.pocketItems).toBe(source.pocketItems)
    expect(accessors.assembly(source).component.pocket('nested-front').itemIds).toEqual(['last', 'shared'])
  })

  it('inserts a missing item at the end of each targeted list and keeps the existing source reference', () => {
    const source = fixture()
    const result = insertPocketItem(createBaseOperationParams(source), { id: 'shared', componentId: 'panel' }).assembly
    const accessor = accessors.assembly(result)
    expect(accessor.component.pocket('front').itemIds).toEqual(['first', 'last', 'shared'])
    expect(accessor.component.pocket('nested-front').itemIds).toEqual(['last', 'shared'])
    expect(accessor.component.pocket('target-t').itemIds).toEqual(['last', 'shared'])
    expect(accessor.component.pocket('nested-t').itemIds).toEqual(['last', 'shared'])
    expect(accessor.component.pocket('target-t').itemIds).not.toBe(accessor.component.pocket('nested-t').itemIds)
    expect(result.components.back).toBe(source.components.back)
  })

  it('updates only the direct target when the selected pocket itself contains descendant pockets', () => {
    const source = fixture()
    const result = insertPocketItem(createBaseOperationParams(source), { id: 'shared', componentId: 'front' }).assembly
    expect(accessors.assembly(result).component.pocket('front').itemIds).toEqual(['first', 'last', 'shared'])
    expect(result.components['nested-t']).toBe(source.components['nested-t'])
  })

  it('returns the original assembly when the item is already last in every target pocket', () => {
    const source = fixture()
    const base = createBaseOperationParams(source)
    const result = insertPocketItem(base, { id: 'shared', componentId: 'panel' }).assembly
    expect(insertPocketItem({ ...base, assembly: result }, { id: 'shared', componentId: 'panel' }).assembly).toBe(
      result,
    )
  })

  it.each([
    { id: 'missing', componentId: 'front', beforeItemId: 'first' },
    { id: 'shared', componentId: 'missing', beforeItemId: undefined },
    { id: 'shared', componentId: 'empty' },
    { id: 'first', componentId: 'front', beforeItemId: 'shared' },
    { id: 'first', componentId: 'front', beforeItemId: 'first' },
    { id: 'first', componentId: 'front', beforeItemId: 'last' },
    { id: 'last', componentId: 'front', beforeItemId: undefined },
  ])(
    'returns the original assembly for an invalid or unchanged insertion: $id, $componentId, $beforeItemId',
    (params) => {
      const source = fixture()
      expect(insertPocketItem(createBaseOperationParams(source), params).assembly).toBe(source)
    },
  )
})
