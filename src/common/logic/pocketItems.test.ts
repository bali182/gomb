import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import type { PocketItemSchema } from '../schemas/pocketItem'
import { d } from '../testData'
import { accessors } from '../utils/accessors'
import { getComputedAssembly } from './getComputedAssembly'
import { processAssemblyComputation } from './processAssemblyComputation'

const small: PocketItemSchema = {
  type: 'pocket-item',
  id: 'small',
  name: 'Small',
  width: 30,
  height: 20,
  topLeftRadius: 2,
  topRightRadius: 3,
  bottomLeftRadius: 4,
  bottomRightRadius: 5,
}
const tall: PocketItemSchema = { ...small, id: 'tall', name: 'Tall', width: 10, height: 500 }
const wide: PocketItemSchema = { ...small, id: 'wide', name: 'Wide', width: 800, height: 10 }
const unused: PocketItemSchema = { ...small, id: 'unused', width: 10000, height: 10000 }
const fixture = () =>
  d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root', width: 100, height: 100 }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    components: [
      d.pocketCluster({
        id: 'cluster',
        children: ['first', 'second'],
        autoWidth: false,
        autoHeight: false,
        width: 100,
        height: 100,
        orientation: 'up',
      }),
      d.tPocket({ id: 'first', itemIds: ['small', 'tall', 'wide'] }),
      d.frontPocket({ id: 'second', itemIds: ['small'], itemCrossAxisOffset: 9, itemOpeningOffset: 13 }),
    ],
    pocketItems: [small, tall, wide, unused],
  })

describe('independent pocket item computation', () => {
  it('calculates ordered occurrences with shared source data and pocket-specific positions', () => {
    const assembly = fixture()
    const snapshot = structuredClone(assembly)
    const computed = getComputedAssembly(assembly, defaultStitchingSettings)
    const accessor = accessors.computedAssembly(computed)
    const first = accessor.component.tPocket('first').items
    const second = accessor.component.frontPocket('second').items
    expect(first.map((item) => item.item.id)).toEqual(['small', 'tall', 'wide'])
    expect(second.map((item) => item.item.id)).toEqual(['small'])
    expect(first[0].item).toBe(second[0].item)
    expect(first[0]).not.toBe(second[0])
    expect(second[0].boundingRect.x.minus(first[0].boundingRect.x).toNumber()).toBe(9)
    expect(second[0].boundingRect.y.eq(first[0].boundingRect.y)).toBe(false)
    expect(assembly).toEqual(snapshot)
  })

  it('includes all occurrences in viewBox bounds and excludes unused object geometry', () => {
    const computed = getComputedAssembly(fixture(), defaultStitchingSettings)
    const items = accessors.computedAssembly(computed).component.tPocket('first').items
    expect(computed.viewBox.y.lte(items[1].boundingRect.y)).toBe(true)
    expect(computed.viewBox.x.lte(items[2].boundingRect.x)).toBe(true)
    expect(computed.viewBox.width.gte(800)).toBe(true)
    expect(computed.viewBox.height.gte(500)).toBe(true)
    expect(computed.viewBox.width.lt(10000)).toBe(true)
    expect(computed.limits.pocketItems.unused.type).toBe('pocket-item')
    expect(accessors.computedAssembly(computed).limits.pocketItem('unused')).toBe(computed.limits.pocketItems.unused)
  })

  it('skips missing references on the first pass, normalizes duplicates and recomputes', () => {
    const source = fixture()
    const first = accessors.assembly(source).component.tPocket('first')
    source.components.first = { ...first, itemIds: ['missing', 'wide', 'small', 'wide'] }
    const snapshot = structuredClone(source)
    const initial = getComputedAssembly(source, defaultStitchingSettings)
    expect(
      accessors
        .computedAssembly(initial)
        .component.tPocket('first')
        .items.map((item) => item.item.id),
    ).toEqual(['wide', 'small', 'wide'])
    const result = processAssemblyComputation(source, defaultStitchingSettings)
    expect(accessors.assembly(result.assembly).component.tPocket('first').itemIds).toEqual(['wide', 'small'])
    expect(
      accessors
        .computedAssembly(result.computedAssembly)
        .component.tPocket('first')
        .items.map((item) => item.item.id),
    ).toEqual(['wide', 'small'])
    expect(result.assembly.pocketItems).toBe(source.pocketItems)
    expect(source).toEqual(snapshot)
  })
})
