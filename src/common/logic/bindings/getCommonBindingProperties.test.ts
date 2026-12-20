import { describe, expect, it } from 'vitest'
import { createBaseOperationParams } from '../../operations/assembly/testUtils'
import type { AssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { getCommonBindingProperties } from './getCommonBindingProperties'

const first = d.panel({ id: 'first', name: 'First', autoWidth: false, autoHeight: false, autoLayoutGap: false })
const second = d.panel({ id: 'second', name: 'Second', autoWidth: false, autoHeight: false, autoLayoutGap: false })
const source = d.assembly({
  frontFace: d.rootPanelFace({ id: 'root-front', children: ['first', 'second'] }),
  id: 'sub',
  root: d.rootPanel({ id: 'root' }),
  components: [first, second],
})

describe('getCommonBindingProperties', () => {
  it('returns no properties for an empty selection and the source properties for one model', () => {
    expect(getCommonBindingProperties(source, [])).toEqual([])
    expect(getCommonBindingProperties(source, [first]).map((property) => property.field)).toContain('width')
  })

  it('keeps the source first and preserves its property order', () => {
    const properties = getCommonBindingProperties(source, [first, second])
    expect(properties.slice(0, 2).map((property) => property.field)).toEqual(['width', 'height'])
    expect(properties[0].fields.map((field) => field.modelId)).toEqual(['first', 'second'])
    expect(properties[0].blockers).toEqual([])
  })

  it('narrows the intersection across all selected models and restores it when a model is removed', () => {
    const frontPocket = d.frontPocket({ id: 'front', openingId: 'opening' })
    const hole = d.hole({ id: 'hole', componentId: 'first' })
    const tPocket = d.tPocket({ id: 'back', openingId: 'opening' })
    const pair = getCommonBindingProperties(source, [frontPocket, hole])
    expect(pair.map((property) => property.field)).toEqual([
      'topLeftRadius',
      'topRightRadius',
      'bottomLeftRadius',
      'bottomRightRadius',
    ])
    const pocketContents = getCommonBindingProperties(source, [frontPocket, tPocket]).find(
      (property) => property.field === 'itemIds',
    )
    expect(pocketContents?.fields).toEqual([
      { type: 'front-pocket-binding-field', modelId: 'front', field: 'itemIds' },
      { type: 't-pocket-binding-field', modelId: 'back', field: 'itemIds' },
    ])
    expect(getCommonBindingProperties(source, [frontPocket, hole, tPocket])).toEqual([])
    expect(getCommonBindingProperties(source, [frontPocket, hole])).toEqual(pair)
  })

  it('intersects by field name rather than merely by value compatibility', () => {
    const opening = createBaseOperationParams(source).readonlyFactory.createSlantedPocketOpening({})
    const hole = d.hole({ id: 'hole', componentId: 'first' })
    expect(getCommonBindingProperties(source, [opening, hole])).toEqual([])
  })

  it('supports component, hole and stitch line radii and opening properties', () => {
    const hole = d.hole({ id: 'hole', componentId: 'first' })
    const stitchLine = d.componentBoundsStitchLine({
      id: 'stitch',
      targetId: 'first',
      targetType: 'component',
      autoCornerRadius: false,
    })
    const radius = getCommonBindingProperties(source, [first, hole, stitchLine]).find(
      (property) => property.field === 'topLeftRadius',
    )
    expect(radius?.fields.map((field) => field.type)).toEqual([
      'panel-binding-field',
      'hole-binding-field',
      'component-bounds-stitch-line-binding-field',
    ])
    expect(radius?.blockers).toEqual([])
    const openings = getCommonBindingProperties(source, [
      createBaseOperationParams(source).readonlyFactory.createRecessedPocketOpening({}),
      createBaseOperationParams(source).readonlyFactory.createRecessedPocketOpening({}),
    ])
    expect(openings.map((property) => property.field)).toContain('recessDepth')
    expect(
      getCommonBindingProperties(source, [
        createBaseOperationParams(source).readonlyFactory.createStraightPocketOpening({}),
      ]),
    ).toEqual([])
  })

  it('allows existing bindings and identifies automatic blockers', () => {
    const automatic = { ...first, autoWidth: true, autoLayoutGap: true }
    const bound: AssemblySchema = {
      ...source,
      bindings: {
        existing: {
          id: 'existing',
          type: 'equal-binding',
          fields: [
            { id: 'one', type: 'panel-binding-field', modelId: first.id, field: 'width' },
            { id: 'two', type: 'panel-binding-field', modelId: second.id, field: 'width' },
          ],
        },
      },
    }
    const properties = getCommonBindingProperties(bound, [automatic, second])
    expect(properties.find((property) => property.field === 'width')?.blockers).toEqual([
      { model: automatic, autoReason: 'auto-width' },
    ])
    expect(properties.find((property) => property.field === 'layoutGap')?.blockers).toEqual([
      { model: automatic, autoReason: 'auto-layout-gap' },
    ])
    expect(properties.find((property) => property.field === 'height')?.blockers).toEqual([])
  })
})

it.each(['width', 'height'] as const)('blocks automatic hole %s and allows stretch bindings to panels', (field) => {
  const hole = d.hole({
    id: 'hole',
    componentId: 'first',
    autoWidth: field === 'width',
    autoHeight: field === 'height',
  })
  const properties = getCommonBindingProperties(source, [first, hole])
  expect(properties.find((property) => property.field === field)?.blockers).toEqual([
    { model: hole, autoReason: field === 'width' ? 'auto-width' : 'auto-height' },
  ])
  expect(properties.find((property) => property.field === (field === 'width' ? 'height' : 'width'))?.blockers).toEqual(
    [],
  )
  expect(properties.find((property) => property.field === 'leftStretch')?.fields.map((field) => field.type)).toEqual([
    'panel-binding-field',
    'hole-binding-field',
  ])
  expect(properties.find((property) => property.field === 'leftStretch')?.blockers).toEqual([])
})

describe('existing binding state', () => {
  const third = d.panel({ id: 'third', autoWidth: false })
  const fourth = d.panel({ id: 'fourth', autoWidth: false })
  const width = (modelId: string) => ({
    id: `${modelId}-width`,
    type: 'panel-binding-field' as const,
    modelId,
    field: 'width' as const,
  })

  it('is unchecked when none of the selected fields is bound', () => {
    expect(getCommonBindingProperties(source, [first, second])[0].checked).toBe(false)
  })

  it('is checked for a common binding even when it has extra members', () => {
    const bound: AssemblySchema = {
      ...source,
      bindings: {
        all: { id: 'all', type: 'equal-binding', fields: [width(first.id), width(second.id), width(third.id)] },
      },
    }
    const property = getCommonBindingProperties(bound, [first, second])[0]
    expect(property.checked).toBe(true)
    expect(property.blockers).toEqual([])
    expect(property.bindings).toEqual([bound.bindings.all])
  })

  it('is indeterminate when only some fields are bound', () => {
    const bound: AssemblySchema = {
      ...source,
      bindings: {
        pair: { id: 'pair', type: 'equal-binding', fields: [width(first.id), width(second.id)] },
      },
    }
    expect(getCommonBindingProperties(bound, [first, second, third])[0].checked).toBe('indeterminate')
  })

  it('is indeterminate for separate groups even when every selected field is bound', () => {
    const bound: AssemblySchema = {
      ...source,
      bindings: {
        pair: { id: 'pair', type: 'equal-binding', fields: [width(first.id), width(second.id)] },
        other: { id: 'other', type: 'equal-binding', fields: [width(third.id), width(fourth.id)] },
      },
    }
    const property = getCommonBindingProperties(bound, [first, second, third, fourth])[0]
    expect(property.checked).toBe('indeterminate')
    expect(property.bindings).toHaveLength(2)
  })

  it('is indeterminate for a binding to a different property on a selected model', () => {
    const bound: AssemblySchema = {
      ...source,
      bindings: {
        mixed: {
          id: 'mixed',
          type: 'equal-binding',
          fields: [width(first.id), { ...width(second.id), field: 'height' }],
        },
      },
    }
    const property = getCommonBindingProperties(bound, [first, second])[0]
    expect(property.checked).toBe('indeterminate')
    expect(property.blockers).toEqual([])
  })
})
