import { describe, expect, it } from 'vitest'
import { applyResolution } from '../../logic/bindings/applyResolution'
import type { BindingPropertyEditSchema } from '../../schemas/bindingEditing'
import type { BindingSchema, PanelBindingFieldSchema } from '../../schemas/bindings'
import type { SubProjectSchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { getSubProjectDiff } from '../../utils/getSubProjectDiff'
import { getSubProjectIds } from '../../utils/idCollectorUtils'
import { editBindings } from './editBindings'
import { createBaseOperationParams } from './testUtils'

const field = (modelId: string): PanelBindingFieldSchema => ({
  id: `${modelId}-width`,
  type: 'panel-binding-field',
  modelId,
  field: 'width',
})
const fixture = (bindings: Record<string, BindingSchema> = {}): SubProjectSchema =>
  d.subProject({
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['a', 'b', 'c', 'd'] }),
    components: ['a', 'b', 'c', 'd'].map((id, index) =>
      d.panel({ id, width: (index + 1) * 100, autoWidth: false, autoHeight: false }),
    ),
    bindings,
  })
const request = (
  modelIds: string[],
  action: BindingPropertyEditSchema['action'] = 'bind',
): BindingPropertyEditSchema => ({
  field: 'width',
  action,
  fields: modelIds.map((modelId) => ({ type: 'panel-binding-field', modelId, field: 'width' })),
})

describe('editBindings', () => {
  it('applies an extraction as one complete result without mutating its input', () => {
    const source = fixture({
      ab: { id: 'ab', type: 'equal-binding', fields: [field('a'), field('b')] },
      cd: { id: 'cd', type: 'equal-binding', fields: [field('c'), field('d')] },
    })
    const snapshot = structuredClone(source)
    const result = editBindings(createBaseOperationParams(source), { edits: [request(['b', 'c'])] })
    const bindings = Object.values(result.bindings)
    expect(bindings).toHaveLength(1)
    expect(bindings[0].fields.map((field) => field.modelId)).toEqual(['b', 'c'])
    expect(result.components).toBe(source.components)
    expect(source).toEqual(snapshot)
    const originalIds = getSubProjectIds(source)
    const newIds = [bindings[0].id, ...bindings[0].fields.map((field) => field.id)]
    expect(new Set(newIds).size).toBe(newIds.length)
    expect(newIds.every((id) => !originalIds.has(id))).toBe(true)
  })

  it('saves a disconnect-only edit and preserves unrelated bindings', () => {
    const source = fixture({
      ab: { id: 'ab', type: 'equal-binding', fields: [field('a'), field('b')] },
      cd: { id: 'cd', type: 'equal-binding', fields: [field('c'), field('d')] },
    })
    const result = editBindings(createBaseOperationParams(source), { edits: [request(['a', 'b'], 'unbind')] })
    expect(result.bindings).toEqual({ cd: source.bindings.cd })
    expect(result.bindings.cd).toBe(source.bindings.cd)
    expect(result.components).toBe(source.components)
  })

  it('returns the original project when a later edit is invalid', () => {
    const source = fixture({ ab: { id: 'ab', type: 'equal-binding', fields: [field('a'), field('b')] } })
    const result = editBindings(createBaseOperationParams(source), {
      edits: [
        request(['a', 'c']),
        {
          field: 'height',
          action: 'bind',
          fields: [
            { type: 'panel-binding-field', modelId: 'a', field: 'height' },
            { type: 'panel-binding-field', modelId: 'missing', field: 'height' },
          ],
        },
      ],
    })
    expect(result).toBe(source)
  })

  it('returns the original project for untouched or already satisfied requests', () => {
    const source = fixture({ ab: { id: 'ab', type: 'equal-binding', fields: [field('a'), field('b')] } })
    expect(editBindings(createBaseOperationParams(source), { edits: [] })).toBe(source)
    expect(editBindings(createBaseOperationParams(source), { edits: [request(['a', 'b'])] })).toBe(source)
    expect(editBindings(createBaseOperationParams(source), { edits: [request(['c', 'd'], 'unbind')] })).toBe(source)
  })

  it('leaves value propagation to the existing resolver and preserves selection order', () => {
    const source = fixture()
    const updated = editBindings(createBaseOperationParams(source), { edits: [request(['b', 'a'])] })
    expect(accessors.subProject(updated).component.panel('a').width).toBe(100)
    const resolved = applyResolution({ input: updated, target: updated, inputDiff: getSubProjectDiff(source, updated) })
    expect(accessors.subProject(resolved).component.panel('a').width).toBe(200)
    expect(accessors.subProject(resolved).component.panel('b').width).toBe(200)
    expect(accessors.subProject(resolved).component.panel('c').width).toBe(300)
  })

  it('disconnects before resolving so removed fields do not adopt the new value', () => {
    const source = fixture({ old: { id: 'old', type: 'equal-binding', fields: [field('a'), field('b'), field('c')] } })
    const updated = editBindings(createBaseOperationParams(source), { edits: [request(['b', 'a'])] })
    const resolved = applyResolution({ input: updated, target: updated, inputDiff: getSubProjectDiff(source, updated) })
    expect(accessors.subProject(resolved).component.panel('a').width).toBe(200)
    expect(accessors.subProject(resolved).component.panel('b').width).toBe(200)
    expect(accessors.subProject(resolved).component.panel('c').width).toBe(300)
  })
})
