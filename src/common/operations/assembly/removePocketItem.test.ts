import { describe, expect, it } from 'vitest'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { removePocketItem } from './removePocketItem'
import { createBaseOperationParams } from './testUtils'

const fixture = () =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.tPocket({ id: 'back', itemIds: ['first', 'shared', 'last'] }),
      d.frontPocket({ id: 'front', itemIds: ['shared'] }),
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

describe('removePocketItem', () => {
  it('removes just the selected pocket reference and preserves the remaining order', () => {
    const source = fixture()
    const {
      assembly: result,
      pocketItemId,
      componentId,
    } = removePocketItem(createBaseOperationParams(source), {
      id: 'shared',
      pocketId: 'back',
    })
    expect(pocketItemId).toBe('shared')
    expect(componentId).toBe('back')
    expect(accessors.assembly(result).component.tPocket('back').itemIds).toEqual(['first', 'last'])
    expect(result.components.front).toBe(source.components.front)
    expect(result.pocketItems).toBe(source.pocketItems)
    expect(accessors.assembly(source).component.tPocket('back').itemIds).toEqual(['first', 'shared', 'last'])
  })

  it.each([
    { id: 'missing', pocketId: 'front' },
    { id: 'shared', pocketId: 'missing' },
    { id: 'shared', pocketId: 'panel' },
    { id: 'first', pocketId: 'front' },
  ])('returns the original assembly when $id cannot be removed from $pocketId', (params) => {
    const source = fixture()
    expect(removePocketItem(createBaseOperationParams(source), params).assembly).toBe(source)
  })
})
