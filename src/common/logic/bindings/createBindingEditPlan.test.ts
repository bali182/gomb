import { describe, expect, it } from 'vitest'
import type { BindingPropertyActionSchema, BindingPropertyEditSchema } from '../../schemas/bindingEditing'
import type { BindingSchema, PanelBindingFieldNameSchema, PanelBindingFieldSchema } from '../../schemas/bindings'
import type { SubProjectSchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { createBindingEditPlan } from './createBindingEditPlan'

const field = (modelId: string, property: PanelBindingFieldNameSchema = 'width'): PanelBindingFieldSchema => ({
  id: `${modelId}-${property}`,
  type: 'panel-binding-field',
  modelId,
  field: property,
})
const binding = (id: string, fields: BindingSchema['fields']): BindingSchema => ({ id, type: 'equal-binding', fields })
const fixture = (bindings: Record<string, BindingSchema> = {}): SubProjectSchema =>
  d.subProject({
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['a', 'b', 'c', 'd'] }),
    components: ['a', 'b', 'c', 'd'].map((id) => d.panel({ id, autoWidth: false, autoHeight: false })),
    bindings,
  })
const edit = (
  modelIds: string[],
  property: PanelBindingFieldNameSchema = 'width',
  action: BindingPropertyActionSchema = 'bind',
): BindingPropertyEditSchema => ({
  field: property,
  action,
  fields: modelIds.map((modelId) => ({ type: 'panel-binding-field', modelId, field: property })),
})

describe('createBindingEditPlan', () => {
  it('plans new bindings without changing the input or generating ids', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const plan = createBindingEditPlan(source, [edit(['a', 'b'])])!
    expect(plan.bindings).toBe(source.bindings)
    expect(plan.newBindings).toEqual([{ type: 'equal-binding', fields: edit(['a', 'b']).fields }])
    expect(plan.effects).toEqual([{ field: 'width', externalDisconnections: [], internalDisconnections: [] }])
    expect(source).toEqual(snapshot)
  })

  it('extends a group without a warning for members included in the new scope', () => {
    const source = fixture({ old: binding('old', [field('a'), field('b'), field('c')]) })
    const plan = createBindingEditPlan(source, [edit(['a', 'b', 'c', 'd'])])!
    expect(plan.bindings).toEqual({})
    expect(plan.newBindings[0].fields.map((field) => field.modelId)).toEqual(['a', 'b', 'c', 'd'])
    expect(plan.effects[0].externalDisconnections).toEqual([])
  })

  it('merges selected groups without reporting intentional connections as losses', () => {
    const source = fixture({ ab: binding('ab', [field('a'), field('b')]), cd: binding('cd', [field('c'), field('d')]) })
    const plan = createBindingEditPlan(source, [edit(['a', 'b', 'c', 'd'])])!
    expect(plan.bindings).toEqual({})
    expect(plan.newBindings).toHaveLength(1)
    expect(plan.effects[0]).toEqual({ field: 'width', externalDisconnections: [], internalDisconnections: [] })
  })

  it('extracts B and C from A+B and C+D, removes singleton remnants and warns about A and D', () => {
    const source = fixture({ ab: binding('ab', [field('a'), field('b')]), cd: binding('cd', [field('c'), field('d')]) })
    const plan = createBindingEditPlan(source, [edit(['b', 'c'])])!
    expect(plan.bindings).toEqual({})
    expect(plan.newBindings[0].fields.map((field) => field.modelId)).toEqual(['b', 'c'])
    expect(plan.effects[0].externalDisconnections).toEqual([field('a'), field('d')])
  })

  it('reports each outside field once and preserves the remaining group with its ids', () => {
    const old = binding('old', [field('a'), field('b'), field('c'), field('d')])
    const source = fixture({ old })
    const plan = createBindingEditPlan(source, [edit(['a', 'b'])])!
    expect(plan.bindings.old).toEqual(binding('old', [field('c'), field('d')]))
    expect(plan.bindings.old.fields[0]).toBe(old.fields[2])
    expect(plan.effects[0].externalDisconnections).toEqual([field('c'), field('d')])
    expect(source.bindings.old).toBe(old)
  })

  it('classifies other properties on selected models separately from unselected models', () => {
    const source = fixture({
      first: binding('first', [field('a'), field('b', 'height')]),
      second: binding('second', [field('b'), field('c', 'height')]),
    })
    const plan = createBindingEditPlan(source, [edit(['a', 'b'])])!
    expect(plan.effects[0].internalDisconnections).toEqual([field('b', 'height')])
    expect(plan.effects[0].externalDisconnections).toEqual([field('c', 'height')])
  })

  it('handles the four mixed bindings from the agreed example', () => {
    const original = fixture({
      ab: binding('ab', [
        field('a'),
        { id: 'b-step', type: 'pocket-cluster-binding-field', modelId: 'b', field: 'pocketStep' },
      ]),
      bc: binding('bc', [
        { id: 'b-width', type: 'pocket-cluster-binding-field', modelId: 'b', field: 'width' },
        field('c', 'height'),
      ]),
      ce: binding('ce', [
        field('c'),
        { id: 'e-margin', type: 'component-bounds-stitch-line-binding-field', modelId: 'e', field: 'stitchMargin' },
      ]),
      da: binding('da', [field('d'), field('a', 'height')]),
    })
    const source: SubProjectSchema = {
      ...original,
      components: { ...original.components, b: d.pocketCluster({ id: 'b', autoWidth: false }) },
      stitchLines: [d.componentBoundsStitchLine({ id: 'e', targetId: 'a', targetType: 'component' })],
    }
    const request = edit(['a', 'b', 'c', 'd'])
    request.fields[1] = { type: 'pocket-cluster-binding-field', modelId: 'b', field: 'width' }
    const plan = createBindingEditPlan(source, [request])!
    expect(plan.bindings).toEqual({})
    expect(plan.effects[0].internalDisconnections.map((field) => `${field.modelId}.${field.field}`)).toEqual([
      'b.pocketStep',
      'c.height',
      'a.height',
    ])
    expect(plan.effects[0].externalDisconnections.map((field) => `${field.modelId}.${field.field}`)).toEqual([
      'e.stitchMargin',
    ])
  })

  it('disconnects without creating a new group and leaves untouched bindings unchanged', () => {
    const widths = binding('widths', [field('a'), field('b'), field('c')])
    const heights = binding('heights', [field('a', 'height'), field('b', 'height')])
    const source = fixture({ widths, heights })
    const plan = createBindingEditPlan(source, [edit(['a', 'b'], 'width', 'unbind')])!
    expect(plan.bindings).toEqual({ heights })
    expect(plan.bindings.heights).toBe(heights)
    expect(plan.newBindings).toEqual([])
    expect(plan.effects[0].externalDisconnections).toEqual([field('c')])
    expect(plan.effects[0].internalDisconnections).toEqual([])
  })

  it.each([
    ['a', 'b', 'c', 'd'],
    ['b', 'c'],
  ])('does not change width bindings when only height is edited: %j', (...modelIds) => {
    const source = fixture({ ab: binding('ab', [field('a'), field('b')]), cd: binding('cd', [field('c'), field('d')]) })
    const plan = createBindingEditPlan(source, [edit(modelIds, 'height')])!
    expect(plan.bindings).toBe(source.bindings)
    expect(plan.effects[0].externalDisconnections).toEqual([])
  })

  it('calculates multiple properties together without depending on their order', () => {
    const source = fixture({
      mixed: binding('mixed', [field('a'), field('b', 'height'), field('c', 'height'), field('d')]),
    })
    const requests = [edit(['a', 'b']), edit(['a', 'b'], 'height')]
    const forward = createBindingEditPlan(source, requests)!
    const reverse = createBindingEditPlan(source, [...requests].reverse())!
    expect(forward.bindings).toEqual(reverse.bindings)
    expect(forward.newBindings).toEqual([...reverse.newBindings].reverse())
    expect(forward.effects).toEqual([...reverse.effects].reverse())
    expect(forward.effects[0].internalDisconnections).toEqual([field('b', 'height')])
    expect(forward.effects[1].internalDisconnections).toEqual([field('a')])
  })

  it('does not replace an already exact group or warn about id-only changes', () => {
    const source = fixture({ pair: binding('pair', [field('a'), field('b')]) })
    const plan = createBindingEditPlan(source, [edit(['b', 'a'])])!
    expect(plan.bindings).toBe(source.bindings)
    expect(plan.newBindings).toEqual([])
    expect(plan.effects[0]).toEqual({ field: 'width', externalDisconnections: [], internalDisconnections: [] })
  })

  it('has no changes when no property is edited or already unbound fields are disconnected', () => {
    const source = fixture()
    expect(createBindingEditPlan(source, [])?.bindings).toBe(source.bindings)
    const plan = createBindingEditPlan(source, [edit(['a', 'b'], 'width', 'unbind')])!
    expect(plan.bindings).toBe(source.bindings)
    expect(plan.newBindings).toEqual([])
  })

  it('resolves field inputs without requiring an id', () => {
    const source = fixture()
    expect(accessors.subProject(source).binding.model(edit(['a', 'b']).fields[0])).toBe(source.components.a)
    expect(
      accessors.subProject(source).optional.binding.model({ type: 'hole-binding-field', modelId: 'a', field: 'width' }),
    ).toBeUndefined()
  })

  const invalidRequests: BindingPropertyEditSchema[][] = [
    [edit(['a'])],
    [edit(['a', 'a'])],
    [edit(['a', 'missing'])],
    [edit(['a', 'b']), edit(['a', 'b'])],
    [edit(['a', 'b']), edit(['b', 'c'], 'height')],
    [edit(['a', 'b']), edit(['a', 'b', 'c'], 'height')],
    [{ ...edit(['a', 'b']), field: 'height' }],
    [
      {
        field: 'width',
        action: 'bind',
        fields: [
          { type: 'panel-binding-field', modelId: 'a', field: 'width' },
          { type: 'panel-binding-field', modelId: 'b', field: 'height' },
        ],
      },
    ],
    [
      {
        field: 'width',
        action: 'bind',
        fields: [
          { type: 'panel-binding-field', modelId: 'a', field: 'width' },
          { type: 'hole-binding-field', modelId: 'b', field: 'width' },
        ],
      },
    ],
  ]
  it.each(invalidRequests.map((edits) => ({ edits })))('rejects invalid edits atomically: $edits', ({ edits }) => {
    const source = fixture()
    const snapshot = structuredClone(source)
    expect(createBindingEditPlan(source, edits)).toBeUndefined()
    expect(source).toEqual(snapshot)
  })

  it.each(['bind', 'unbind'] as const)('respects automatic-field blockers for %s', (action) => {
    const source = fixture()
    source.components.a = d.panel({ id: 'a', autoWidth: true })
    expect(createBindingEditPlan(source, [edit(['a', 'b'], 'width', action)])).toBeUndefined()
  })
})
