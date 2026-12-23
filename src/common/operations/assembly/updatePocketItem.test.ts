import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../../defaultStates'
import { getComputedAssembly } from '../../logic/getComputedAssembly'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { getAssemblyDiff } from '../../utils/getAssemblyDiff'
import { createBaseOperationParams } from './testUtils'
import { updatePocketItem } from './updatePocketItem'

const pocketItem: PocketItemSchema = {
  type: 'pocket-item',
  id: 'shared',
  name: 'Card',
  width: 30,
  height: 20,
  topLeftRadius: 1,
  topRightRadius: 2,
  bottomLeftRadius: 3,
  bottomRightRadius: 4,
  color: '#123456',
}
const fixture = () =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    components: [
      d.pocketCluster({ id: 'cluster', children: ['a', 'b'] }),
      d.tPocket({ id: 'a', itemIds: ['shared'] }),
      d.frontPocket({ id: 'b', itemIds: ['shared'] }),
    ],
    pocketItems: [pocketItem, { ...pocketItem, id: 'other', name: 'Other' }],
  })

describe('updatePocketItem', () => {
  it('updates a shared definition and every computed occurrence without changing pocket references', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const changed: PocketItemSchema = {
      ...pocketItem,
      name: 'Changed',
      width: 85,
      height: 54,
      color: '#abcdef',
      topLeftRadius: 7,
    }
    const { assembly: result, pocketItemId } = updatePocketItem(createBaseOperationParams(source), {
      pocketItem: changed,
    })
    expect(pocketItemId).toBe(changed.id)
    expect(result.pocketItems.shared).toBe(changed)
    expect(result.pocketItems.other).toBe(source.pocketItems.other)
    expect(result.components).toBe(source.components)
    expect(result.bindings).toBe(source.bindings)
    const computed = accessors.computedAssembly(getComputedAssembly(result, defaultStitchingSettings))
    for (const id of ['a', 'b']) {
      const [item] = computed.component.pocket(id).items
      expect(item.item).toBe(changed)
      expect(item.boundingRect.width.toNumber()).toBe(85)
      expect(item.boundingRect.height.toNumber()).toBe(54)
      expect(accessors.assembly(result).component.pocket(id).itemIds).toEqual(['shared'])
    }
    expect(getAssemblyDiff(source, result).pocketItems.shared).toEqual({ before: pocketItem, after: changed })
    expect(source).toEqual(snapshot)
  })

  it('returns the original assembly for an absent ID, identical instance or equal copy', () => {
    const source = fixture()
    const base = createBaseOperationParams(source)
    expect(updatePocketItem(base, { pocketItem: { ...pocketItem, id: 'missing' } }).assembly).toBe(source)
    expect(updatePocketItem(base, { pocketItem }).assembly).toBe(source)
    expect(updatePocketItem(base, { pocketItem: { ...pocketItem } }).assembly).toBe(source)
  })

  it('allows clearing the optional color', () => {
    const source = fixture()
    const result = updatePocketItem(createBaseOperationParams(source), {
      pocketItem: { ...pocketItem, color: undefined },
    }).assembly
    expect(result.pocketItems.shared.color).toBeUndefined()
    expect(source.pocketItems.shared.color).toBe('#123456')
  })
})
