import { describe, expect, it } from 'vitest'
import type { BindingFieldSchema, BindingValueSchema } from '../../schemas/bindings'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { accessors } from '../../utils/accessors'
import { NameGenerator } from '../../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../../utils/factory/ReadonlyModelObjectFactory'
import { IdGenerator } from '../../utils/random/IdGenerator'
import { areBindingValuesEqual, getBindingFieldValue, setBindingFieldValue } from './bindingFieldValues'

describe('areBindingValuesEqual', () => {
  it.each<[BindingValueSchema, BindingValueSchema, boolean]>([
    [undefined, undefined, true],
    ['item', 'item', true],
    ['item', 'other', false],
    [10, 10, true],
    [10, 20, false],
    [true, true, true],
    [false, false, true],
    [true, false, false],
    [10, '10', false],
    [0, false, false],
    [undefined, '', false],
    [NaN, NaN, true],
    [NaN, 0, false],
    [0, -0, false],
    [[], [], true],
    [['a', 'b'], ['a', 'b'], true],
    [['a', 'a'], ['a', 'a'], true],
    [[], ['a'], false],
    [['a'], ['a', 'b'], false],
    [['a', 'b'], ['a', 'c'], false],
    [['a', 'b'], ['b', 'a'], false],
    [['a', 'a'], ['a', 'b'], false],
    [[], undefined, false],
    [[], '', false],
    [['a'], 'a', false],
    [[], 0, false],
    [[], false, false],
  ])('compares %j and %j as %s in both directions', (first, second, expected) => {
    expect(areBindingValuesEqual(first, second)).toBe(expected)
    expect(areBindingValuesEqual(second, first)).toBe(expected)
  })

  it('accepts the same array instance without changing it', () => {
    const value = ['a', 'b']
    expect(areBindingValuesEqual(value, value)).toBe(true)
    expect(value).toEqual(['a', 'b'])
  })
})

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN))
const fields: BindingFieldSchema[] = [
  { id: 'root-field', type: 'root-panel-binding-field', modelId: 'root', field: 'width' },
  { id: 'item-width', type: 'pocket-item-binding-field', modelId: 'item', field: 'width' },
  { id: 'item-height', type: 'pocket-item-binding-field', modelId: 'item', field: 'height' },
  { id: 'item-topLeftRadius', type: 'pocket-item-binding-field', modelId: 'item', field: 'topLeftRadius' },
  { id: 'item-topRightRadius', type: 'pocket-item-binding-field', modelId: 'item', field: 'topRightRadius' },
  { id: 'item-bottomLeftRadius', type: 'pocket-item-binding-field', modelId: 'item', field: 'bottomLeftRadius' },
  { id: 'item-bottomRightRadius', type: 'pocket-item-binding-field', modelId: 'item', field: 'bottomRightRadius' },
  { id: 'panel-field', type: 'panel-binding-field', modelId: 'panel', field: 'height' },
  { id: 'cluster-field', type: 'pocket-cluster-binding-field', modelId: 'cluster', field: 'width' },
  { id: 'front-field', type: 'front-pocket-binding-field', modelId: 'front', field: 'topLeftRadius' },
  { id: 'pocket-field', type: 't-pocket-binding-field', modelId: 'pocket', field: 'tPocketTabWidth' },
  { id: 'hole-field', type: 'hole-binding-field', modelId: 'hole', field: 'width' },
  {
    id: 'bounds-field',
    type: 'component-bounds-stitch-line-binding-field',
    modelId: 'bounds',
    field: 'topLeftRadius',
  },
  { id: 'stitch-field', type: 't-pocket-stitch-line-binding-field', modelId: 'stitch', field: 'startOffset' },
  { id: 'recessed-field', type: 'recessed-binding-field', modelId: 'recessed', field: 'recessDepth' },
  { id: 'slanted-field', type: 'slanted-binding-field', modelId: 'slanted', field: 'slantOffset' },
  { id: 'optical-field', type: 'optical-illusion-binding-field', modelId: 'optical', field: 'illusionStartInset' },
]
const fixture = () =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel', 'cluster'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root', width: 10 }),
    components: [
      d.panel({ id: 'panel', height: 10 }),
      d.pocketCluster({ id: 'cluster', width: 10, children: ['front', 'pocket'] }),
      d.frontPocket({ id: 'front', topLeftRadius: 10 }),
      d.tPocket({ id: 'pocket', tPocketTabWidth: 10 }),
    ],
    holes: [d.hole({ id: 'hole', componentId: 'panel', width: 10 })],
    stitchLines: [
      d.componentBoundsStitchLine({ id: 'bounds', targetId: 'panel', targetType: 'component', topLeftRadius: 10 }),
      d.tPocketStitchLine({ id: 'stitch', targetId: 'pocket', targetType: 'component', startOffset: 10 }),
    ],
    pocketItems: [
      {
        id: 'item',
        type: 'pocket-item',
        name: 'Card',
        width: 10,
        height: 10,
        topLeftRadius: 10,
        topRightRadius: 10,
        bottomLeftRadius: 10,
        bottomRightRadius: 10,
      },
    ],
    pocketOpenings: [
      { ...modelFactory.createRecessedPocketOpening({}), id: 'recessed', recessDepth: 10 },
      { ...modelFactory.createSlantedPocketOpening({}), id: 'slanted', slantOffset: 10 },
      { ...modelFactory.createOpticalIllusionPocketOpening({}), id: 'optical', illusionStartInset: 10 },
    ],
  })

describe('binding field values', () => {
  it.each(fields)('reads and updates $type without changing other fields or the source', (bindingField) => {
    const before = fixture()
    const snapshot = structuredClone(before)
    expect(getBindingFieldValue(accessors.assembly(before).binding.model(bindingField), bindingField)).toBe(10)
    const result = setBindingFieldValue(before, bindingField, 35)
    expect(getBindingFieldValue(accessors.assembly(result).binding.model(bindingField), bindingField)).toBe(35)
    expect(before).toEqual(snapshot)
    for (const other of fields) {
      if (other !== bindingField) {
        expect(getBindingFieldValue(accessors.assembly(result).binding.model(other), other)).toBe(10)
      }
    }
    expect(setBindingFieldValue(result, bindingField, 35)).toBe(result)
  })

  it('rejects incompatible primitive values and enum values before changing a model', () => {
    const input = fixture()
    expect(() => setBindingFieldValue(input, fields[0], 'invalid')).toThrow('Incompatible binding value')
    expect(() => setBindingFieldValue(input, fields[0], undefined)).toThrow('Incompatible binding value')
    expect(() =>
      setBindingFieldValue(
        input,
        { id: 'anchor', type: 'panel-binding-field', modelId: 'panel', field: 'mainAxisAnchor' },
        'portrait',
      ),
    ).toThrow('Incompatible binding value')
    expect(getBindingFieldValue(accessors.assembly(input).binding.model(fields[0]), fields[0])).toBe(10)
  })

  it('rejects an invalid stored value when reading or updating a field', () => {
    const input = fixture()
    const bindingField = fields[0]
    const model = accessors.assembly(input).binding.model(bindingField)
    const invalidValue = { id: 'invalid' }
    Object.defineProperty(model, bindingField.field, { value: invalidValue })

    expect(() => getBindingFieldValue(model, bindingField)).toThrow('Expected a binding value.')
    expect(() => setBindingFieldValue(input, bindingField, 35)).toThrow('Expected a binding value.')
    expect(model).toHaveProperty(bindingField.field, invalidValue)
  })
})
