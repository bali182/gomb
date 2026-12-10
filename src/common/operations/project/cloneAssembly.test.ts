import { describe, expect, it } from 'vitest'
import { defaultSlantedPocketOpening, defaultStitchingSettings } from '../../defaultStates'
import { getComputedAssembly } from '../../logic/getComputedAssembly'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { accessors } from '../../utils/accessors'
import { NameGenerator } from '../../utils/factory/NameGenerator'
import { narrowers } from '../../utils/narrowers'
import { cloneAssembly } from './cloneAssembly'

import { getProjectIds } from '../../utils/idCollectorUtils'

const nameGenerator = new NameGenerator(EN.defaultNames)

describe('cloneAssembly', () => {
  it('builds a complete cloned subproject from the component tree result', () => {
    const root = d.rootPanel({ id: 'root', name: 'Wallet' })
    const panel = d.panel({ id: 'panel', name: 'Panel' })
    const hole = d.hole({ id: 'hole', componentId: panel.id, name: 'Hole' })
    const stitchLine = d.componentBoundsStitchLine({
      id: 'stitch-line',
      name: 'Stitch line',
      targetId: hole.id,
      targetType: 'hole',
    })
    const sourceAssembly = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
      components: [panel],
      holes: [hole],
      id: 'source-sub-project',
      root,
      stitchLines: [stitchLine],
    })
    const existingRoot = d.rootPanel({ id: 'existing-root', name: 'Wallet 1' })
    const existingAssembly = d.assembly({ id: 'existing-sub-project', root: existingRoot })
    const project = d.project({ id: 'project', subProjects: [sourceAssembly, existingAssembly] })

    const result = cloneAssembly(project, {
      assembly: sourceAssembly,
      nameGenerator,
    })
    const clonedAssembly = narrowers.assert.assembly(result.subProjects[result.subProjects.length - 1])

    const copiedRoot = clonedAssembly.components[clonedAssembly.root]
    const copiedPanelId = accessors
      .assembly(clonedAssembly)
      .component.childIds(accessors.assembly(clonedAssembly).component.rootPanel().frontFaceId)[0]
    const copiedHole = clonedAssembly.holes[0]
    expect(clonedAssembly.id).toMatch(/^assembly-/)
    expect(copiedRoot).toMatchObject({ id: expect.stringMatching(/^root-panel-/), name: 'Wallet 2' })
    expect(narrowers.assert.panel(clonedAssembly.components[copiedPanelId]).name).toBe('Panel')
    expect(copiedHole).toMatchObject({ componentId: copiedPanelId, id: expect.stringMatching(/^hole-/), name: 'Hole' })
    expect(clonedAssembly.stitchLines).toMatchObject([
      {
        id: expect.stringMatching(/^component-bounds-stitch-line-/),
        targetId: copiedHole.id,
        targetType: 'hole',
        name: 'Stitch line',
      },
    ])
    const originalIds = getProjectIds(project)
    for (const id of getProjectIds({ subProjects: [clonedAssembly] })) {
      expect(originalIds.has(id)).toBe(false)
    }
  })
  it('remaps cluster and pocket stitch owners while retaining one computed object per source', () => {
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [
        d.pocketCluster({ id: 'cluster', children: ['t', 'front'] }),
        d.tPocket({ id: 't' }),
        d.frontPocket({ id: 'front' }),
      ],
      stitchLines: [
        d.tPocketStitchLine({ id: 'shared', targetId: 'cluster', targetType: 'component' }),
        d.tPocketStitchLine({ id: 'local', targetId: 't', targetType: 'component' }),
      ],
    })
    const project = d.project({ id: 'project', subProjects: [source] })
    const snapshot = structuredClone(project)
    const result = cloneAssembly(project, {
      assembly: source,
      nameGenerator,
    })
    const cloned = narrowers.assert.assembly(result.subProjects[1])
    const accessor = accessors.assembly(cloned)
    const clusterId = accessor.component.rootPanelFace(accessor.component.rootPanel().frontFaceId).children[0]
    const pocketId = accessor.component.pocketCluster(clusterId).children[0]
    expect(cloned.stitchLines).toHaveLength(2)
    expect(cloned.stitchLines.map((line) => line.targetId)).toEqual([clusterId, pocketId])
    const computed = getComputedAssembly(cloned, defaultStitchingSettings)
    expect(Object.values(computed.stitchLines).flat()).toHaveLength(2)
    expect(accessors.computedAssembly(computed).stitchLine.byId(cloned.stitchLines[0].id).routes[0].targetId).toBe(
      pocketId,
    )
    expect(project).toEqual(snapshot)
  })
})

it('maps entryComponentId references inside a full subproject clone', () => {
  const source = d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [d.panel({ id: 'panel' })],
    stitchLines: [
      d.componentBoundsStitchLine({
        id: 'stitch',
        targetId: 'panel',
        targetType: 'component',
        entryComponentId: 'root-front',
        exitComponentId: 'root-back',
      }),
    ],
  })
  const project = d.project({ id: 'project', subProjects: [source] })
  const cloned = narrowers.assert.assembly(cloneAssembly(project, { assembly: source, nameGenerator }).subProjects[1])
  expect(cloned.stitchLines[0]).toMatchObject({
    targetId: accessors
      .assembly(cloned)
      .component.childIds(accessors.assembly(cloned).component.rootPanel().frontFaceId)[0],
    entryComponentId: accessors.assembly(cloned).component.rootPanel().frontFaceId,
    exitComponentId: accessors.assembly(cloned).component.rootPanel().backFaceId,
  })
})

it.each(['missing-root', 'missing-child', 'cycle'])('does not clone an invalid subproject: %s', (invalidity) => {
  const source = d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [d.panel({ id: 'panel' })],
  })
  if (invalidity === 'missing-root') {
    source.root = 'missing'
  } else {
    accessors
      .assembly(source)
      .component.childIds('panel')
      .splice(
        0,
        accessors.assembly(source).component.childIds('panel').length,
        ...[invalidity === 'cycle' ? 'root' : 'missing'],
      )
  }
  const project = d.project({ id: 'project', subProjects: [source] })
  expect(cloneAssembly(project, { assembly: source, nameGenerator })).toBe(project)
})

it('clones the complete binding structure with fresh IDs and remapped models', () => {
  const source = d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel', 'cluster'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.panel({ id: 'panel' }),
      d.pocketCluster({ id: 'cluster', children: ['t', 'front'] }),
      d.tPocket({ id: 't', openingId: 'shared-opening' }),
      d.frontPocket({ id: 'front', openingId: 'shared-opening' }),
    ],
    holes: [d.hole({ id: 'hole', componentId: 'panel' })],
    stitchLines: [
      d.componentBoundsStitchLine({
        id: 'stitch',
        targetId: 'hole',
        targetType: 'hole',
        entryComponentId: 'root-front',
        exitComponentId: 'root-back',
      }),
    ],
    pocketOpenings: [
      { id: 'shared-opening', type: 'slanted', name: 'Shared', slantOffset: 4, slantSide: 'start' },
      { id: 'unused-opening', type: 'slanted', name: 'Unused', slantOffset: 4, slantSide: 'start' },
    ],
    bindings: {
      dimensions: {
        id: 'dimensions',
        type: 'equal-binding',
        fields: [
          { id: 'root-field', type: 'root-panel-binding-field', modelId: 'root', field: 'width' },
          { id: 'panel-field', type: 'panel-binding-field', modelId: 'panel', field: 'height' },
          { id: 'hole-field', type: 'hole-binding-field', modelId: 'hole', field: 'width' },
          {
            id: 'stitch-field',
            type: 'component-bounds-stitch-line-binding-field',
            modelId: 'stitch',
            field: 'topLeftRadius',
          },
        ],
      },
      openings: {
        id: 'openings',
        type: 'equal-binding',
        fields: [
          { id: 'shared-field', type: 'slanted-binding-field', modelId: 'shared-opening', field: 'slantOffset' },
          { id: 'unused-field', type: 'slanted-binding-field', modelId: 'unused-opening', field: 'slantOffset' },
        ],
      },
    },
  })
  const project = d.project({ id: 'project', subProjects: [source] })
  const snapshot = structuredClone(project)
  const cloned = narrowers.assert.assembly(cloneAssembly(project, { assembly: source, nameGenerator }).subProjects[1])
  const copiedBindings = Object.values(cloned.bindings)
  expect(copiedBindings).toHaveLength(2)
  const dimensions = copiedBindings[0]
  const openings = copiedBindings[1]
  const copiedOpening = Object.values(cloned.pocketOpenings).find((opening) => opening.name === 'Shared')
  const unusedOpening = Object.values(cloned.pocketOpenings).find((opening) => opening.name === 'Unused')
  expect(dimensions.fields.map((field) => field.modelId)).toEqual([
    cloned.root,
    accessors.assembly(cloned).component.childIds(accessors.assembly(cloned).component.rootPanel().frontFaceId)[0],
    cloned.holes[0].id,
    cloned.stitchLines[0].id,
  ])
  expect(openings.fields.map((field) => field.modelId)).toEqual([copiedOpening?.id, unusedOpening?.id])
  const accessor = accessors.assembly(cloned)
  const cluster = accessor.component.pocketCluster(
    accessors.assembly(cloned).component.childIds(accessor.component.rootPanel().frontFaceId)[1],
  )
  expect(accessor.component.tPocket(cluster.children[0]).openingId).toBe(copiedOpening?.id)
  expect(accessor.component.frontPocket(cluster.children[1]).openingId).toBe(copiedOpening?.id)
  const originalBindings = Object.values(source.bindings)
  for (const [index, binding] of copiedBindings.entries()) {
    expect(cloned.bindings[binding.id]).toBe(binding)
    expect(binding.id).toMatch(/^equal-binding-/)
    expect(binding).not.toBe(originalBindings[index])
    expect(binding.fields).not.toBe(originalBindings[index].fields)
    expect(binding.fields.map(({ type, field }) => ({ type, field }))).toEqual(
      originalBindings[index].fields.map(({ type, field }) => ({ type, field })),
    )
    for (const [fieldIndex, field] of binding.fields.entries()) {
      expect(field.id.startsWith(`${field.type}-`)).toBe(true)
      expect(field).not.toBe(originalBindings[index].fields[fieldIndex])
    }
  }
  const originalIds = getProjectIds(project)
  for (const id of getProjectIds({ subProjects: [cloned] })) {
    expect(originalIds.has(id)).toBe(false)
  }
  expect(project).toEqual(snapshot)
})

const openingFixture = () => {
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

it('retains unused definitions and the default reference when duplicating a subproject', () => {
  const { assembly } = openingFixture()
  const unused = { type: 'slanted' as const, ...defaultSlantedPocketOpening, id: 'unused', name: 'Unused' }
  const source = { ...assembly, pocketOpenings: { ...assembly.pocketOpenings, unused } }
  const result = cloneAssembly(d.project({ id: 'project', subProjects: [source] }), {
    assembly: source,
    nameGenerator,
  })
  const cloned = narrowers.assert.assembly(result.subProjects[1])
  expect(cloned.defaultPocketOpening).not.toBe(source.defaultPocketOpening)
  expect(cloned.pocketOpenings[cloned.defaultPocketOpening]).toMatchObject({ name: 'Default' })
  expect(Object.values(cloned.pocketOpenings).map(({ id: _id, ...opening }) => opening)).toEqual(
    Object.values(source.pocketOpenings).map(({ id: _id, ...opening }) => opening),
  )
  for (const opening of Object.values(cloned.pocketOpenings)) {
    const id = opening.id
    expect(id.startsWith(`${opening.type}-pocket-opening-`)).toBe(true)
    expect(Object.keys(source.pocketOpenings)).not.toContain(id)
  }
  expect(cloned.pocketOpenings).not.toBe(source.pocketOpenings)
  const copiedShared = Object.values(cloned.pocketOpenings).find((opening) => opening.name === 'Slanted')
  expect(Object.values(cloned.pocketOpenings).find((opening) => opening.name === 'Unused')).toEqual({
    ...unused,
    id: expect.stringMatching(/^slanted-pocket-opening-/),
  })
  for (const pocket of Object.values(cloned.components)) {
    if (pocket.type === 't-pocket' || pocket.type === 'front-pocket') {
      expect(pocket.openingId).toBe(copiedShared?.id)
    }
  }
})

it('clones all pocket items and preserves sharing inside the cloned assembly', () => {
  const item: PocketItemSchema = {
    type: 'pocket-item',
    id: 'item',
    name: 'Custom',
    width: 30,
    height: 20,
    topLeftRadius: 1,
    topRightRadius: 2,
    bottomLeftRadius: 3,
    bottomRightRadius: 4,
    color: '#123456',
  }
  const unused: PocketItemSchema = { ...item, id: 'unused', name: 'Unused' }
  const source = d.assembly({
    id: 'source',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    components: [
      d.pocketCluster({ id: 'cluster', children: ['a', 'b'] }),
      d.tPocket({ id: 'a', itemIds: ['item'] }),
      d.frontPocket({ id: 'b', itemIds: ['item'] }),
    ],
    pocketItems: [item, unused],
  })
  const project = d.project({ id: 'project', subProjects: [source] })
  const snapshot = structuredClone(project)
  const result = cloneAssembly(project, { assembly: source, nameGenerator })
  const cloned = narrowers.assert.assembly(result.subProjects[1])
  const clonedItems = accessors.assembly(cloned).pocketItem.pocketItems()
  expect(clonedItems).toHaveLength(2)
  const clonedItem = clonedItems.find((candidate) => candidate.name === 'Custom')!
  const clonedUnused = clonedItems.find((candidate) => candidate.name === 'Unused')!
  expect(clonedItem).toEqual({ ...item, id: expect.stringMatching(/^pocket-item-/) })
  expect(clonedUnused).toEqual({ ...unused, id: expect.stringMatching(/^pocket-item-/) })
  expect(clonedItem.id).not.toBe(item.id)
  expect(clonedItem).not.toBe(item)
  const pockets = accessors.assembly(cloned).component.pockets()
  expect(pockets.map((pocket) => pocket.itemIds)).toEqual([[clonedItem.id], [clonedItem.id]])
  expect(pockets[0].itemIds).not.toBe(pockets[1].itemIds)
  expect(pockets[0].itemIds).not.toBe(accessors.assembly(source).component.tPocket('a').itemIds)
  expect(project).toEqual(snapshot)
})
