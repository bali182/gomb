import { describe, expect, it } from 'vitest'
import { createBaseOperationParams } from '../operations/assembly/testUtils'

import { defaultStitchingSettings } from '../defaultStates'
import { addBindingFields } from '../operations/assembly/addBindingFields'
import { addBindings } from '../operations/assembly/addBindings'
import { deleteComponent } from '../operations/assembly/deleteComponent'
import { deletePocketOpening } from '../operations/assembly/deletePocketOpening'
import { flip } from '../operations/assembly/flip'
import { insertPocketItem } from '../operations/assembly/insertPocketItem'
import { removePocketItem } from '../operations/assembly/removePocketItem'
import { updateComponent } from '../operations/assembly/updateComponent'
import { updateHole } from '../operations/assembly/updateHole'
import { updateStitchLine } from '../operations/assembly/updateStitchLine'
import type { BindingFieldSchema, EqualBindingSchema } from '../schemas/bindings'
import type { BindingFieldInputSchema } from '../schemas/factory'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { AssemblySchema } from '../schemas/subProject'
import { d } from '../testData'
import { accessors } from '../utils/accessors'
import { getComputedAssembly } from './getComputedAssembly'
import { processAssemblyComputation } from './processAssemblyComputation'

const equal = (id: string, fields: BindingFieldSchema[]): EqualBindingSchema => ({
  id,
  type: 'equal-binding',
  fields,
})
const offsetFixture = (): AssemblySchema =>
  d.assembly({
    id: 'sub',
    root: d.rootPanel({ id: 'root', width: 100, height: 80 }),
    holes: [d.hole({ id: 'hole', componentId: 'root-front', width: 20, height: 20 })],
    stitchLines: [
      d.componentBoundsStitchLine({
        id: 'stitch',
        targetId: 'root-front',
        targetType: 'component',
        top: false,
        topLeftCorner: false,
        topRightCorner: false,
        autoCornerRadius: false,
        startOffset: 15,
      }),
    ],
    bindings: {
      linked: equal('linked', [
        { id: 'hole-offset', type: 'hole-binding-field', modelId: 'hole', field: 'xOffset' },
        {
          id: 'stitch-offset',
          type: 'component-bounds-stitch-line-binding-field',
          modelId: 'stitch',
          field: 'startOffset',
        },
      ]),
    },
  })

const pocketContentsFixture = (): AssemblySchema =>
  d.assembly({
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
    components: [
      d.pocketCluster({ id: 'cluster', children: ['front', 'back', 'extra'] }),
      d.frontPocket({ id: 'front', itemIds: ['first', 'second'] }),
      d.tPocket({ id: 'back', itemIds: ['second'] }),
      d.tPocket({ id: 'extra', itemIds: ['extra'] }),
    ],
    pocketItems: ['first', 'second', 'extra'].map(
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

const pocketContentsFields: BindingFieldInputSchema[] = [
  { type: 'front-pocket-binding-field', modelId: 'front', field: 'itemIds' },
  { type: 't-pocket-binding-field', modelId: 'back', field: 'itemIds' },
]

const bindPocketContents = (source: AssemblySchema): AssemblySchema => {
  const input = addBindings(createBaseOperationParams(source), {
    bindings: [{ type: 'equal-binding', fields: pocketContentsFields }],
  }).assembly
  return processAssemblyComputation(input, defaultStitchingSettings, source).assembly
}

describe('processAssemblyComputation', () => {
  it('patches the supplied subproject and returns matching geometry without mutating the input', () => {
    const selected = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
      id: 'selected',
      root: d.rootPanel({ id: 'root', width: 130, height: 80 }),
      components: [d.panel({ id: 'panel', width: 100, height: 50, autoWidth: true, autoHeight: true })],
    })
    const before = structuredClone(selected)
    const result = processAssemblyComputation(selected, defaultStitchingSettings)
    const patched = result.assembly

    expect(patched.id).toBe(selected.id)
    expect(accessors.assembly(patched).component.panel('panel')).toMatchObject({ width: 130, height: 80 })
    expect(result.computedAssembly).toEqual(getComputedAssembly(patched, defaultStitchingSettings))
    expect(selected).toEqual(before)
  })

  it('computes the subproject with the supplied common stitching settings', () => {
    const selected = d.assembly({
      id: 'selected',
      root: d.rootPanel({ id: 'root', width: 120, height: 80, topLeftRadius: 20 }),
      stitchLines: [
        d.componentBoundsStitchLine({
          id: 'stitch',
          targetId: 'root-front',
          targetType: 'component',
          autoCornerRadius: true,
        }),
      ],
    })
    const stitchingSettings = { ...defaultStitchingSettings, stitchMargin: 8 }
    const result = processAssemblyComputation(selected, stitchingSettings)
    const patched = result.assembly
    const stitchLine = accessors.assembly(patched).stitchLine.bounds('stitch')
    const computed = accessors.computedAssembly(result.computedAssembly).stitchLine.byId('stitch')

    expect(stitchLine.topLeftRadius).toBe(computed.autoComputedCornerRadius.topLeft.toNumber())
    expect(result.computedAssembly).toEqual(getComputedAssembly(patched, stitchingSettings))
    expect(result.computedAssembly).not.toEqual(getComputedAssembly(patched, defaultStitchingSettings))
  })

  it('rejects a subproject whose root component does not exist', () => {
    const assembly = { ...d.assembly({ id: 'sub', root: d.rootPanel({ id: 'root' }) }), root: 'missing' }
    expect(() => processAssemblyComputation(assembly, defaultStitchingSettings)).toThrow()
  })

  it('keeps the manually edited value when a patcher resets that field', () => {
    const source = offsetFixture()
    const previous = updateHole(createBaseOperationParams(source), {
      hole: { ...source.holes[0], xOffset: 15 },
    }).assembly
    const input = updateStitchLine(createBaseOperationParams(previous), {
      stitchLine: { ...accessors.assembly(previous).stitchLine.bounds('stitch'), startOffset: 25 },
    }).assembly
    const result = processAssemblyComputation(input, defaultStitchingSettings, previous)
    const assembly = result.assembly
    expect(accessors.assembly(assembly).hole.byId('hole').xOffset).toBe(25)
    expect(accessors.assembly(assembly).stitchLine.bounds('stitch').startOffset).toBe(25)
    expect(result.computedAssembly).toEqual(getComputedAssembly(assembly, defaultStitchingSettings))
    expect(accessors.assembly(input).stitchLine.bounds('stitch').startOffset).toBe(25)
    expect(accessors.assembly(previous).stitchLine.bounds('stitch').startOffset).toBe(15)
  })

  it('preserves offsets when their endpoint is temporarily inactive', () => {
    const source = offsetFixture()
    const input = updateHole(createBaseOperationParams(source), { hole: { ...source.holes[0], xOffset: 15 } }).assembly
    const result = processAssemblyComputation(input, defaultStitchingSettings, input)
    expect(accessors.assembly(result.assembly).hole.byId('hole').xOffset).toBe(15)
    expect(accessors.assembly(result.assembly).stitchLine.bounds('stitch').startOffset).toBe(15)
  })

  it('keeps equal saved radii while computing independent local limits', () => {
    const radii = { topLeftRadius: 10, topRightRadius: 60, bottomLeftRadius: 60, bottomRightRadius: 60 }
    const before = d.assembly({
      id: 'sub',
      root: d.rootPanel({ id: 'root', width: 200, height: 150 }),
      holes: [
        d.hole({
          id: 'large',
          componentId: 'root-front',
          width: 60,
          height: 60,
          xAnchor: 'start',
          yAnchor: 'start',
          ...radii,
        }),
        d.hole({
          id: 'small',
          componentId: 'root-front',
          width: 20,
          height: 20,
          xAnchor: 'start',
          yAnchor: 'start',
          xOffset: 100,
          ...radii,
        }),
      ],
      bindings: {
        linked: equal('linked', [
          { id: 'large-radius', type: 'hole-binding-field', modelId: 'large', field: 'topLeftRadius' },
          { id: 'small-radius', type: 'hole-binding-field', modelId: 'small', field: 'topLeftRadius' },
        ]),
      },
    })
    const input = updateHole(createBaseOperationParams(before), {
      hole: { ...before.holes[1], topLeftRadius: 60 },
    }).assembly
    const result = processAssemblyComputation(input, defaultStitchingSettings, before)
    expect(result.assembly.holes.map((hole) => hole.topLeftRadius)).toEqual([60, 60])
    expect(result.computedAssembly.holes.large.cornerRadius.topLeft.toNumber()).toBe(30)
    expect(result.computedAssembly.holes.small.cornerRadius.topLeft.toNumber()).toBe(10)
  })

  it('resolves a multi-field mirror from the first post-operation value', () => {
    const before = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['a', 'b'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root', width: 200, height: 150 }),
      components: [
        d.panel({
          id: 'a',
          width: 80,
          height: 80,
          autoWidth: false,
          autoHeight: false,
          topLeftRadius: 10,
          topRightRadius: 20,
        }),
        d.panel({
          id: 'b',
          width: 80,
          height: 80,
          autoWidth: false,
          autoHeight: false,
          topLeftRadius: 10,
          topRightRadius: 30,
        }),
      ],
      bindings: {
        linked: equal('linked', [
          { id: 'a-radius', type: 'panel-binding-field', modelId: 'a', field: 'topLeftRadius' },
          { id: 'b-radius', type: 'panel-binding-field', modelId: 'b', field: 'topLeftRadius' },
        ]),
      },
    })
    const mirrored = flip(createBaseOperationParams(before), {
      model: accessors.assembly(before).component.rootPanelFace('root-front'),
      axis: 'horizontal',
    }).assembly
    const result = processAssemblyComputation(mirrored, defaultStitchingSettings, before)
    expect(accessors.assembly(result.assembly).component.panel('a').topLeftRadius).toBe(20)
    expect(accessors.assembly(result.assembly).component.panel('b').topLeftRadius).toBe(20)
  })

  it('cleans up references and removes a binding with no surviving fields', () => {
    const before = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [d.panel({ id: 'panel', autoWidth: false, autoHeight: false })],
      stitchLines: ['first', 'second'].map((id) =>
        d.componentBoundsStitchLine({ id, targetId: 'root-front', targetType: 'component', entryComponentId: 'panel' }),
      ),
      bindings: {
        size: equal('size', [{ id: 'panel-width', type: 'panel-binding-field', modelId: 'panel', field: 'width' }]),
      },
    })
    const input = deleteComponent(createBaseOperationParams(before), { id: 'panel' }).assembly
    const result = processAssemblyComputation(input, defaultStitchingSettings, before)
    expect(
      result.assembly.stitchLines.map(
        (stitchLine) => accessors.assembly(result.assembly).stitchLine.bounds(stitchLine.id).entryComponentId,
      ),
    ).toEqual([undefined, undefined])
    expect(result.assembly.bindings).not.toHaveProperty('size')
    expect(result.assembly.components).not.toHaveProperty('panel')
  })

  it('keeps linked pockets on the replacement opening after an opening is deleted', () => {
    const before = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [
        d.pocketCluster({ id: 'cluster', children: ['a', 'b'] }),
        d.tPocket({ id: 'a', openingId: 'removed' }),
        d.tPocket({ id: 'b', openingId: 'removed' }),
      ],
      bindings: {
        linked: equal('linked', [
          { id: 'a-opening', type: 't-pocket-binding-field', modelId: 'a', field: 'openingId' },
          { id: 'b-opening', type: 't-pocket-binding-field', modelId: 'b', field: 'openingId' },
        ]),
      },
    })
    const input = deletePocketOpening(createBaseOperationParams(before), { id: 'removed' }).assembly
    const result = processAssemblyComputation(input, defaultStitchingSettings, before)
    expect(accessors.assembly(result.assembly).component.tPocket('a').openingId).toBe(before.defaultPocketOpening)
    expect(accessors.assembly(result.assembly).component.tPocket('b').openingId).toBe(before.defaultPocketOpening)
    expect(result.assembly.pocketOpenings).not.toHaveProperty('removed')
  })
})

describe('pocket contents bindings', () => {
  it('uses the first field for a new binding and the existing list when adding a field', () => {
    const source = pocketContentsFixture()
    const bound = bindPocketContents(source)
    const frontItemIds = accessors.assembly(bound).component.frontPocket('front').itemIds
    expect(frontItemIds).toEqual(['first', 'second'])
    expect(accessors.assembly(bound).component.tPocket('back').itemIds).toEqual(frontItemIds)
    expect(accessors.assembly(source).component.tPocket('back').itemIds).toEqual(['second'])

    const input = addBindingFields(createBaseOperationParams(bound), {
      bindingId: Object.values(bound.bindings)[0].id,
      fields: [{ type: 't-pocket-binding-field', modelId: 'extra', field: 'itemIds' }],
    }).assembly
    const { assembly } = processAssemblyComputation(input, defaultStitchingSettings, bound)
    const accessor = accessors.assembly(assembly)
    const lists = ['front', 'back', 'extra'].map((id) => accessor.component.pocket(id).itemIds)
    expect(lists).toEqual([frontItemIds, frontItemIds, frontItemIds])
    expect(new Set(lists).size).toBe(3)
  })

  it('propagates insertion, reordering and removal from either pocket', () => {
    const bound = bindPocketContents(pocketContentsFixture())
    const inserted = insertPocketItem(createBaseOperationParams(bound), {
      id: 'extra',
      componentId: 'back',
      beforeItemId: 'second',
    }).assembly
    const afterInsert = processAssemblyComputation(inserted, defaultStitchingSettings, bound).assembly
    expect(accessors.assembly(afterInsert).component.frontPocket('front').itemIds).toEqual(['first', 'extra', 'second'])

    const reordered = insertPocketItem(createBaseOperationParams(afterInsert), {
      id: 'second',
      componentId: 'front',
      beforeItemId: 'first',
    }).assembly
    const afterReorder = processAssemblyComputation(reordered, defaultStitchingSettings, afterInsert).assembly
    expect(accessors.assembly(afterReorder).component.tPocket('back').itemIds).toEqual(['second', 'first', 'extra'])

    const removed = removePocketItem(createBaseOperationParams(afterReorder), {
      id: 'first',
      pocketId: 'back',
    }).assembly
    const afterRemove = processAssemblyComputation(removed, defaultStitchingSettings, afterReorder).assembly
    const accessor = accessors.assembly(afterRemove)
    const frontItemIds = accessor.component.frontPocket('front').itemIds
    const backItemIds = accessor.component.tPocket('back').itemIds
    expect(frontItemIds).toEqual(['second', 'extra'])
    expect(backItemIds).toEqual(frontItemIds)
    expect(backItemIds).not.toBe(frontItemIds)
  })

  it.each([[['second', 'missing', 'first']], [['second', 'first', 'second']]])(
    'does not reintroduce invalid references from %j after patching',
    (itemIds) => {
      const bound = bindPocketContents(pocketContentsFixture())
      const front = accessors.assembly(bound).component.frontPocket('front')
      const input = updateComponent(createBaseOperationParams(bound), { component: { ...front, itemIds } }).assembly
      const { assembly } = processAssemblyComputation(input, defaultStitchingSettings, bound)
      const accessor = accessors.assembly(assembly)
      expect(accessor.component.frontPocket('front').itemIds).toEqual(['second', 'first'])
      expect(accessor.component.tPocket('back').itemIds).toEqual(['second', 'first'])
    },
  )
})

describe('obsolete stitch binding fields', () => {
  it.each([
    'topStartOffset',
    'top',
    'right',
    'bottom',
    'left',
    'topLeftCorner',
    'topRightCorner',
    'bottomRightCorner',
    'bottomLeftCorner',
  ])('ignores obsolete %s before resolving bindings and removes it afterward', (field) => {
    const source = offsetFixture()
    const obsolete = {
      id: 'old',
      type: 'component-bounds-stitch-line-binding-field',
      modelId: 'stitch',
      field,
    } as unknown as BindingFieldSchema
    source.bindings.linked = {
      ...source.bindings.linked,
      fields: [obsolete, source.bindings.linked.fields[0]],
    }
    const result = processAssemblyComputation(source, defaultStitchingSettings)
    expect(result.assembly.bindings.linked.fields).toEqual([source.bindings.linked.fields[1]])
  })
})
