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
      d.frontPocket({ id: 'front', itemIds: ['first', 'last'] }),
      d.tPocket({ id: 'back', itemIds: ['shared'] }),
      d.panel({ id: 'panel' }),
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
      pocketId: 'front',
      beforeItemId: 'last',
    })
    expect(accessors.assembly(result).component.frontPocket('front').itemIds).toEqual(['first', 'shared', 'last'])
    expect(result.components.back).toBe(source.components.back)
    expect(result.pocketItems).toBe(source.pocketItems)
    expect(accessors.assembly(source).component.frontPocket('front').itemIds).toEqual(['first', 'last'])
  })

  it('appends when no item is specified as an insertion point', () => {
    const result = insertPocketItem(createBaseOperationParams(fixture()), {
      id: 'shared',
      pocketId: 'front',
      beforeItemId: undefined,
    })
    expect(accessors.assembly(result).component.frontPocket('front').itemIds).toEqual(['first', 'last', 'shared'])
  })

  it('moves an existing reference to the requested point without duplicating it', () => {
    const result = insertPocketItem(createBaseOperationParams(fixture()), {
      id: 'last',
      pocketId: 'front',
      beforeItemId: 'first',
    })
    expect(accessors.assembly(result).component.frontPocket('front').itemIds).toEqual(['last', 'first'])
  })

  it.each([
    { id: 'missing', pocketId: 'front', beforeItemId: 'first' },
    { id: 'shared', pocketId: 'missing', beforeItemId: undefined },
    { id: 'shared', pocketId: 'panel', beforeItemId: undefined },
    { id: 'first', pocketId: 'front', beforeItemId: 'shared' },
    { id: 'first', pocketId: 'front', beforeItemId: 'first' },
    { id: 'first', pocketId: 'front', beforeItemId: 'last' },
    { id: 'last', pocketId: 'front', beforeItemId: undefined },
  ])('returns the original assembly for an invalid or unchanged insertion: $id, $pocketId, $beforeItemId', (params) => {
    const source = fixture()
    expect(insertPocketItem(createBaseOperationParams(source), params)).toBe(source)
  })
})
