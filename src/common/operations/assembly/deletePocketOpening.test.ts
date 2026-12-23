import { describe, expect, it } from 'vitest'
import { defaultSlantedPocketOpening } from '../../defaultStates'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { deletePocketOpening } from './deletePocketOpening'
import { createBaseOperationParams } from './testUtils'

const fixture = () => {
  const opening = {
    type: 'slanted' as const,
    ...defaultSlantedPocketOpening,
    id: 'shared',
    name: 'Slanted',
    offset: 1000,
  }
  const defaultOpening = { id: 'custom-default', name: 'Default', type: 'straight' } as const
  const root = d.rootPanel({ id: 'root', width: 100, height: 100 })
  const cluster = d.pocketCluster({ id: 'cluster', children: ['t', 'front'] })
  const t = d.tPocket({ id: 't', openingId: opening.id })
  const front = d.frontPocket({ id: 'front', openingId: opening.id })
  const original = d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    id: 'sub',
    root,
    components: [cluster, t, front],
    pocketOpenings: [opening, defaultOpening],
  })
  const assembly = {
    ...original,
    defaultPocketOpening: defaultOpening.id,
  }
  return {
    assembly,
    opening,
    defaultOpening,
    t,
    front,
    root,
    cluster,
    originalDefaultOpeningId: original.defaultPocketOpening,
  }
}

describe('deletePocketOpening', () => {
  it('reassigns all users to the current default without changing unrelated components', () => {
    const { assembly, defaultOpening, root, cluster } = fixture()
    const snapshot = structuredClone(assembly)
    const {
      assembly: updated,
      pocketOpeningId,
      componentIds,
    } = deletePocketOpening(createBaseOperationParams(assembly), {
      id: 'shared',
    })
    expect(pocketOpeningId).toBe('shared')
    expect(componentIds).toEqual(['t', 'front'])
    const accessor = accessors.assembly(updated)
    expect(accessor.component.tPocket('t').openingId).toBe(defaultOpening.id)
    expect(accessor.component.frontPocket('front').openingId).toBe(defaultOpening.id)
    expect(accessor.optional.pocketOpening.byId('shared')).toBeUndefined()
    expect(accessor.component.rootPanel()).toBe(root)
    expect(accessor.component.pocketCluster('cluster')).toBe(cluster)
    expect(assembly).toEqual(snapshot)
  })

  it('protects the current default rather than the initial default ID', () => {
    const { assembly, originalDefaultOpeningId } = fixture()
    expect(
      deletePocketOpening(createBaseOperationParams(assembly), { id: assembly.defaultPocketOpening }).assembly,
    ).toBe(assembly)
    expect(deletePocketOpening(createBaseOperationParams(assembly), { id: 'missing' }).assembly).toBe(assembly)
    expect(
      deletePocketOpening(createBaseOperationParams(assembly), { id: originalDefaultOpeningId }).assembly
        .pocketOpenings,
    ).not.toHaveProperty(originalDefaultOpeningId)
  })

  it('preserves the components record when deleting an unused opening', () => {
    const { assembly, originalDefaultOpeningId } = fixture()
    const updated = deletePocketOpening(createBaseOperationParams(assembly), { id: originalDefaultOpeningId }).assembly
    expect(updated.components).toBe(assembly.components)
    expect(updated.pocketOpenings).not.toHaveProperty(originalDefaultOpeningId)
    expect(assembly.pocketOpenings).toHaveProperty(originalDefaultOpeningId)
  })
})
