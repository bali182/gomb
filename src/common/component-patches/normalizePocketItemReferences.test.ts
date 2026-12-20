import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import type { PocketItemSchema } from '../schemas/pocketItem'
import { d } from '../testData'
import { accessors } from '../utils/accessors'
import { normalizePocketItemReferences } from './normalizePocketItemReferences'

const item: PocketItemSchema = {
  type: 'pocket-item',
  id: 'item',
  name: 'Item',
  width: 20,
  height: 10,
  topLeftRadius: 0,
  topRightRadius: 0,
  bottomLeftRadius: 0,
  bottomRightRadius: 0,
}
const fixture = (itemIds: string[]) =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    components: [d.pocketCluster({ id: 'cluster', children: ['pocket'] }), d.frontPocket({ id: 'pocket', itemIds })],
    pocketItems: [item, { ...item, id: 'other' }, { ...item, id: 'unused' }],
  })

describe('normalizePocketItemReferences', () => {
  it('preserves first occurrences in order without changing unused objects or the input', () => {
    const source = fixture(['missing', 'other', 'item', 'other', 'missing', 'item'])
    const snapshot = structuredClone(source)
    const result = normalizePocketItemReferences(source, getComputedAssembly(source, defaultStitchingSettings))
    expect(accessors.assembly(result).component.frontPocket('pocket').itemIds).toEqual(['other', 'item'])
    expect(result.pocketItems).toBe(source.pocketItems)
    expect(result.components.root).toBe(source.components.root)
    expect(source).toEqual(snapshot)
    expect(normalizePocketItemReferences(result, getComputedAssembly(result, defaultStitchingSettings))).toBe(result)
  })
  it.each([{ ids: [] }, { ids: ['item'] }, { ids: ['other', 'item'] }])(
    'preserves references when the list is already valid: $ids',
    ({ ids }) => {
      const source = fixture(ids)
      expect(normalizePocketItemReferences(source, getComputedAssembly(source, defaultStitchingSettings))).toBe(source)
    },
  )
  it('removes all references when no object exists', () => {
    const source = { ...fixture(['item', 'other']), pocketItems: {} }
    const result = normalizePocketItemReferences(source, getComputedAssembly(source, defaultStitchingSettings))
    expect(accessors.assembly(result).component.frontPocket('pocket').itemIds).toEqual([])
  })
})
