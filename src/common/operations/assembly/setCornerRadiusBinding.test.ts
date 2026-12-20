import { describe, expect, it } from 'vitest'
import { applyResolution } from '../../logic/bindings/applyResolution'
import { CORNER_RADIUS_FIELD_ORDER } from '../../logic/bindings/cornerRadiusBindingUtils'
import type { BindingSchema } from '../../schemas/bindings'
import type { HasCornerRadiusSchema } from '../../schemas/common'
import type { AssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { getAssemblyDiff } from '../../utils/getAssemblyDiff'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { setCornerRadiusBinding } from './setCornerRadiusBinding'
import { createBaseOperationParams } from './testUtils'

const fixture = (bindings: Record<string, BindingSchema> = {}): AssemblySchema =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.panel({ id: 'panel', topLeftRadius: 10, topRightRadius: 20, bottomLeftRadius: 30, bottomRightRadius: 40 }),
    ],
    holes: [d.hole({ id: 'hole', componentId: 'panel' })],
    stitchLines: [
      d.componentBoundsStitchLine({
        id: 'stitch',
        targetType: 'component',
        targetId: 'panel',
        autoCornerRadius: false,
      }),
    ],
    pocketItems: [
      {
        id: 'item',
        type: 'pocket-item',
        name: 'Card',
        width: 10,
        height: 10,
        topLeftRadius: 1,
        topRightRadius: 2,
        bottomLeftRadius: 3,
        bottomRightRadius: 4,
      },
    ],
    bindings,
  })

const pair = (id: string, fields: readonly (keyof HasCornerRadiusSchema)[]): BindingSchema => ({
  id,
  type: 'equal-binding',
  fields: fields.map((field) => ({ id: `${id}-${field}`, type: 'panel-binding-field', modelId: 'panel', field })),
})

describe('setCornerRadiusBinding', () => {
  it('creates a diagonal binding in canonical order with unique ids and no input mutation', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const sourceIds = getAssemblyIds(source)
    const result = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'panel',
      fields: ['bottomRightRadius', 'topLeftRadius'],
    })
    const bindings = Object.values(result.bindings)
    expect(bindings).toHaveLength(1)
    const binding = bindings[0]
    expect(binding.fields.map((field) => field.field)).toEqual(['topLeftRadius', 'bottomRightRadius'])
    expect(binding.fields.every((field) => field.modelId === 'panel' && field.type === 'panel-binding-field')).toBe(
      true,
    )
    const ids = [binding.id, ...binding.fields.map((field) => field.id)]
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => !sourceIds.has(id))).toBe(true)
    expect(result.components).toBe(source.components)
    expect(source).toEqual(snapshot)
  })

  it('binds and unbinds all four corners of a pocket item', () => {
    const source = fixture()
    const result = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'item',
      fields: CORNER_RADIUS_FIELD_ORDER,
    })

    const bindings = Object.values(result.bindings)
    expect(bindings).toHaveLength(1)
    expect(bindings[0].fields.map((field) => field.field)).toEqual(CORNER_RADIUS_FIELD_ORDER)
    expect(
      bindings[0].fields.every((field) => field.type === 'pocket-item-binding-field' && field.modelId === 'item'),
    ).toBe(true)

    const unbound = setCornerRadiusBinding(createBaseOperationParams(result), {
      modelId: 'item',
      fields: [],
    })
    expect(unbound.bindings).toEqual({})
  })

  it('changes the existing binding while retaining its id and surviving field ids', () => {
    const existing = pair('radius', ['topLeftRadius', 'topRightRadius'])
    const unrelated: BindingSchema = {
      id: 'width',
      type: 'equal-binding',
      fields: [{ id: 'root-width', type: 'root-panel-binding-field', modelId: 'root', field: 'width' }],
    }
    const source = fixture({ radius: existing, width: unrelated })
    const snapshot = structuredClone(source)
    const result = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'panel',
      fields: ['bottomRightRadius', 'topLeftRadius', 'bottomLeftRadius'],
    })
    expect(Object.keys(result.bindings)).toEqual(['radius', 'width'])
    expect(result.bindings.radius.fields.map((field) => field.field)).toEqual([
      'topLeftRadius',
      'bottomLeftRadius',
      'bottomRightRadius',
    ])
    expect(result.bindings.radius.fields[0]).toBe(existing.fields[0])
    expect(result.bindings.width).toBe(unrelated)
    expect(source).toEqual(snapshot)
  })

  it('orders all four corners canonically and deduplicates the selection', () => {
    const source = fixture()
    const result = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'panel',
      fields: ['bottomRightRadius', 'bottomLeftRadius', 'topRightRadius', 'topLeftRadius', 'topLeftRadius'],
    })
    expect(Object.values(result.bindings)[0].fields.map((field) => field.field)).toEqual(CORNER_RADIUS_FIELD_ORDER)
  })

  const emptySelections: (readonly (keyof HasCornerRadiusSchema)[])[] = [[], ['topLeftRadius']]
  it.each(emptySelections)('deletes the internal binding for selection %j', (...fields) => {
    const source = fixture({ radius: pair('radius', CORNER_RADIUS_FIELD_ORDER) })
    const snapshot = structuredClone(source)
    const result = setCornerRadiusBinding(createBaseOperationParams(source), { modelId: 'panel', fields })
    expect(result.bindings).toEqual({})
    expect(source).toEqual(snapshot)
  })

  it('returns the original reference for an unchanged binding or fewer than two unbound corners', () => {
    const source = fixture({ radius: pair('radius', ['topLeftRadius', 'bottomRightRadius']) })
    expect(
      setCornerRadiusBinding(createBaseOperationParams(source), {
        modelId: 'panel',
        fields: ['bottomRightRadius', 'topLeftRadius'],
      }),
    ).toBe(source)
    const unbound = fixture()
    for (const fields of emptySelections) {
      expect(setCornerRadiusBinding(createBaseOperationParams(unbound), { modelId: 'panel', fields })).toBe(unbound)
    }
  })

  it('preserves an external binding while creating and deleting an independent internal binding', () => {
    const external = pair('external', ['topLeftRadius'])
    external.fields.push({ id: 'hole-radius', type: 'hole-binding-field', modelId: 'hole', field: 'topLeftRadius' })
    const source = fixture({ external })
    const added = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'panel',
      fields: ['bottomLeftRadius', 'bottomRightRadius'],
    })
    expect(Object.values(added.bindings)).toHaveLength(2)
    expect(added.bindings.external).toBe(external)
    const removed = setCornerRadiusBinding(createBaseOperationParams(added), { modelId: 'panel', fields: [] })
    expect(removed.bindings).toEqual({ external })
    expect(removed.bindings.external).toBe(external)
    expect(
      setCornerRadiusBinding(createBaseOperationParams(source), {
        modelId: 'panel',
        fields: ['topLeftRadius', 'topRightRadius'],
      }),
    ).toBe(source)
  })

  it('rejects any change when two separate internal bindings exist', () => {
    const source = fixture({
      top: pair('top', ['topLeftRadius', 'topRightRadius']),
      bottom: pair('bottom', ['bottomLeftRadius', 'bottomRightRadius']),
    })
    for (const fields of [[], CORNER_RADIUS_FIELD_ORDER]) {
      expect(setCornerRadiusBinding(createBaseOperationParams(source), { modelId: 'panel', fields })).toBe(source)
    }
  })

  it('rejects automatic radii and corners disabled by the opening orientation', () => {
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [d.pocketCluster({ id: 'cluster', orientation: 'up' })],
      stitchLines: [
        d.componentBoundsStitchLine({
          id: 'stitch',
          targetType: 'component',
          targetId: 'root-front',
          autoCornerRadius: true,
        }),
      ],
    })
    for (const modelId of ['cluster', 'stitch']) {
      expect(
        setCornerRadiusBinding(createBaseOperationParams(source), {
          modelId,
          fields: ['topLeftRadius', 'topRightRadius'],
        }),
      ).toBe(source)
    }
    const result = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'cluster',
      fields: ['bottomLeftRadius', 'bottomRightRadius'],
    })
    expect(Object.values(result.bindings)[0].fields.map((field) => field.type)).toEqual([
      'pocket-cluster-binding-field',
      'pocket-cluster-binding-field',
    ])
  })

  it.each(['root', 'hole', 'stitch'])('supports corner bindings on %s', (modelId) => {
    const source = fixture()
    const result = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId,
      fields: ['topLeftRadius', 'topRightRadius'],
    })
    expect(Object.values(result.bindings)[0].fields.every((field) => field.modelId === modelId)).toBe(true)
  })

  it('leaves value propagation to the resolver, including edits to a non-first field', () => {
    const source = fixture()
    const updated = setCornerRadiusBinding(createBaseOperationParams(source), {
      modelId: 'panel',
      fields: ['bottomRightRadius', 'topLeftRadius'],
    })
    const resolved = applyResolution({ input: source, target: updated, inputDiff: getAssemblyDiff(source, updated) })
    expect(accessors.assembly(resolved).component.panel('panel').bottomRightRadius).toBe(10)
    const panel = accessors.assembly(resolved).component.panel('panel')
    const edited: AssemblySchema = {
      ...resolved,
      components: { ...resolved.components, panel: { ...panel, bottomRightRadius: 25 } },
    }
    const propagated = applyResolution({
      input: resolved,
      target: edited,
      inputDiff: getAssemblyDiff(resolved, edited),
    })
    expect(accessors.assembly(propagated).component.panel('panel').topLeftRadius).toBe(25)
  })

  it('returns the original reference for a missing model', () => {
    const source = fixture()
    expect(
      setCornerRadiusBinding(createBaseOperationParams(source), {
        modelId: 'missing',
        fields: ['topLeftRadius', 'topRightRadius'],
      }),
    ).toBe(source)
  })
})
