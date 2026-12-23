import { describe, expect, it } from 'vitest'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { AssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { accessors } from '../../utils/accessors'
import { NameGenerator } from '../../utils/factory/NameGenerator'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { clonePocketOpening } from './clonePocketOpening'
import { createBaseOperationParams } from './testUtils'

const nameGenerator = new NameGenerator(EN)
const openings: PocketOpeningSchema[] = [
  { id: 'straight-source', type: 'straight', name: 'Opening' },
  {
    id: 'recessed-source',
    type: 'recessed',
    name: 'Opening',
    recessOuterInset: 17,
    recessInnerOffset: 11,
    recessOuterRadius: 3,
    recessInnerRadius: 4,
    recessDepth: 8,
  },
  { id: 'slanted-source', type: 'slanted', name: 'Opening', slantOffset: 13, slantSide: 'end' },
  {
    id: 'optical-source',
    type: 'optical-illusion',
    name: 'Opening',
    illusionSide: 'end',
    illusionStartInset: 7,
    illusionEndInset: 9,
    illusionLeadingRadius: 2,
    illusionTrailingRadius: 5,
  },
]

const fixture = (opening: PocketOpeningSchema): AssemblySchema =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.pocketCluster({ id: 'cluster', children: ['front', 'pocket'] }),
      d.frontPocket({ id: 'front', openingId: opening.id }),
      d.tPocket({ id: 'pocket', openingId: opening.id }),
    ],
    pocketOpenings: [opening, { id: 'following', type: 'straight', name: 'Following' }],
  })

describe('clonePocketOpening', () => {
  it.each(openings)('copies $type with a new ID and name', (opening) => {
    const source = fixture(opening)
    const snapshot = structuredClone(source)
    const { assembly: result, pocketOpeningId } = clonePocketOpening(
      createBaseOperationParams(source, { name: nameGenerator }),
      { id: opening.id },
    )
    const originalIds = getAssemblyIds(source)
    const copies = Object.values(result.pocketOpenings).filter((opening) => !originalIds.has(opening.id))
    expect(copies).toHaveLength(1)
    const cloned = copies[0]
    expect(pocketOpeningId).toBe(cloned.id)

    expect(cloned).toEqual({ ...opening, id: expect.any(String), name: 'Opening 1' })
    expect(cloned.id.startsWith(`${opening.type}-pocket-opening-`)).toBe(true)
    expect(Object.keys(result.pocketOpenings)).toHaveLength(Object.keys(source.pocketOpenings).length + 1)
    for (const id of Object.keys(source.pocketOpenings)) {
      expect(result.pocketOpenings[id]).toBe(source.pocketOpenings[id])
    }
    expect(result.defaultPocketOpening).toBe(source.defaultPocketOpening)
    expect(result.components).toBe(source.components)
    expect(result.holes).toBe(source.holes)
    expect(result.stitchLines).toBe(source.stitchLines)
    expect(result.bindings).toBe(source.bindings)
    expect(accessors.assembly(result).component.frontPocket('front').openingId).toBe(opening.id)
    expect(accessors.assembly(result).component.tPocket('pocket').openingId).toBe(opening.id)
    expect(source).toEqual(snapshot)
  })

  it('avoids names used by other opening types when cloning a numbered name', () => {
    const opening: PocketOpeningSchema = {
      id: 'source',
      type: 'slanted',
      name: 'Opening 1',
      slantOffset: 13,
      slantSide: 'end',
    }
    const original = fixture(opening)
    const source: AssemblySchema = {
      ...original,
      pocketOpenings: {
        ...original.pocketOpenings,
        occupied: { id: 'occupied', type: 'straight', name: 'Opening 2' },
      },
    }
    const result = clonePocketOpening(createBaseOperationParams(source, { name: nameGenerator }), {
      id: opening.id,
    }).assembly
    const originalIds = getAssemblyIds(source)
    const copies = Object.values(result.pocketOpenings).filter((opening) => !originalIds.has(opening.id))
    expect(copies).toHaveLength(1)
    expect(copies[0].name).toBe('Opening 3')
    expect(source.pocketOpenings.source.name).toBe('Opening 1')
  })

  it('clones the default opening without changing which opening is the default', () => {
    const source = fixture(openings[0])
    const result = clonePocketOpening(createBaseOperationParams(source, { name: nameGenerator }), {
      id: source.defaultPocketOpening,
    }).assembly
    expect(Object.keys(result.pocketOpenings)).toHaveLength(Object.keys(source.pocketOpenings).length + 1)
    expect(result.defaultPocketOpening).toBe(source.defaultPocketOpening)
    expect(result.pocketOpenings[source.defaultPocketOpening]).toBe(source.pocketOpenings[source.defaultPocketOpening])
  })

  it('keeps existing bindings on the source opening and pocket references unchanged', () => {
    const original = fixture(openings[1])
    const source: AssemblySchema = {
      ...original,
      bindings: {
        depth: {
          id: 'depth',
          type: 'equal-binding',
          fields: [
            { id: 'opening-depth', type: 'recessed-binding-field', modelId: openings[1].id, field: 'recessDepth' },
            { id: 'root-width', type: 'root-panel-binding-field', modelId: 'root', field: 'width' },
          ],
        },
        reference: {
          id: 'reference',
          type: 'equal-binding',
          fields: [
            { id: 'front-opening', type: 'front-pocket-binding-field', modelId: 'front', field: 'openingId' },
            { id: 'pocket-opening', type: 't-pocket-binding-field', modelId: 'pocket', field: 'openingId' },
          ],
        },
      },
    }
    const snapshot = structuredClone(source)
    const result = clonePocketOpening(createBaseOperationParams(source, { name: nameGenerator }), {
      id: openings[1].id,
    }).assembly
    expect(result.bindings).toBe(source.bindings)
    expect(result.components).toBe(source.components)
    expect(source).toEqual(snapshot)
  })

  it('returns the same subproject for a missing source', () => {
    const source = fixture(openings[0])
    const snapshot = structuredClone(source)
    expect(
      clonePocketOpening(createBaseOperationParams(source, { name: nameGenerator }), { id: 'missing' }).assembly,
    ).toBe(source)
    expect(source).toEqual(snapshot)
  })
})
