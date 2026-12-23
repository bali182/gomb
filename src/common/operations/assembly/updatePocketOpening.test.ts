import { describe, expect, it } from 'vitest'
import { defaultSlantedPocketOpening } from '../../defaultStates'
import type { SlantedPocketOpeningSchema, StraightPocketOpeningSchema } from '../../schemas/pocketOpening'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { comparators } from '../../utils/comparators'
import { createBaseOperationParams } from './testUtils'
import { updatePocketOpening } from './updatePocketOpening'

const fixture = () => {
  const opening: SlantedPocketOpeningSchema = {
    type: 'slanted',
    ...defaultSlantedPocketOpening,
    id: 'shared',
    name: 'Slanted',
    slantOffset: 1000,
  }
  const defaultOpening: StraightPocketOpeningSchema = { id: 'custom-default', name: 'Default', type: 'straight' }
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

describe('updatePocketOpening', () => {
  it('updates one shared definition while retaining pocket references', () => {
    const { assembly, opening, t, front } = fixture()
    const snapshot = structuredClone(assembly)
    const changedOpening: SlantedPocketOpeningSchema = { ...opening, slantOffset: 900 }
    const { assembly: updated, pocketOpeningId } = updatePocketOpening(createBaseOperationParams(assembly), {
      opening: changedOpening,
    })
    expect(pocketOpeningId).toBe(changedOpening.id)
    expect(updated.components).toBe(assembly.components)
    expect(accessors.assembly(updated).pocketOpening.byId(t.openingId)).toBe(changedOpening)
    expect(accessors.assembly(updated).pocketOpening.byId(front.openingId)).toBe(changedOpening)
    expect(updated.pocketOpenings.shared).toMatchObject({ slantOffset: 900 })
    expect(comparators.assembly(assembly, updated)).toBe(false)
    expect(assembly).toEqual(snapshot)
  })

  it('rejects type changes and unknown openings', () => {
    const { assembly, opening } = fixture()
    expect(
      updatePocketOpening(createBaseOperationParams(assembly), {
        opening: { id: opening.id, name: opening.name, type: 'straight' },
      }).assembly,
    ).toBe(assembly)
    expect(
      updatePocketOpening(createBaseOperationParams(assembly), { opening: { ...opening, id: 'missing' } }).assembly,
    ).toBe(assembly)
  })
})
