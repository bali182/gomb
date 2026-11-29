import { describe, expect, it } from 'vitest'
import type { BindingSchema, PanelBindingFieldNameSchema, PanelBindingFieldSchema } from '../../schemas/bindings'
import { isBindingPropertyChangeEffective } from './isBindingPropertyChangeEffective'

const field = (modelId: string, field: PanelBindingFieldNameSchema = 'width'): PanelBindingFieldSchema => ({
  id: `${modelId}-${field}`,
  type: 'panel-binding-field',
  modelId,
  field,
})
const binding = (id: string, fields: PanelBindingFieldSchema[]): BindingSchema => ({
  id,
  type: 'equal-binding',
  fields,
})
const selectedFields = [field('a'), field('b')]

describe('isBindingPropertyChangeEffective', () => {
  it('only binds when the selected fields are unbound', () => {
    expect(isBindingPropertyChangeEffective(selectedFields, [], 'bind')).toBe(true)
    expect(isBindingPropertyChangeEffective(selectedFields, [], 'unbind')).toBe(false)
  })

  it.each([
    [field('a'), field('b')],
    [field('b'), field('a')],
  ])('only unbinds an exact group regardless of member order: %j', (...fields) => {
    const bindings = [binding('exact', fields)]
    expect(isBindingPropertyChangeEffective(selectedFields, bindings, 'bind')).toBe(false)
    expect(isBindingPropertyChangeEffective(selectedFields, bindings, 'unbind')).toBe(true)
  })

  it.each([
    {
      name: 'a common group with an unselected model',
      bindings: [binding('larger', [field('a'), field('b'), field('c')])],
    },
    {
      name: 'a common group with another field on a selected model',
      bindings: [binding('mixed', [field('a'), field('b'), field('a', 'height')])],
    },
    {
      name: 'a binding to another field instead of the selected field',
      bindings: [binding('mixed', [field('a'), field('b', 'height')])],
    },
    {
      name: 'a partially bound selection',
      bindings: [binding('partial', [field('a'), field('c')])],
    },
    {
      name: 'separate groups',
      bindings: [binding('first', [field('a'), field('c')]), binding('second', [field('b'), field('d', 'height')])],
    },
  ])('keeps both actions effective for $name without changing the input', ({ bindings }) => {
    const fieldsSnapshot = structuredClone(selectedFields)
    const bindingsSnapshot = structuredClone(bindings)
    expect(isBindingPropertyChangeEffective(selectedFields, bindings, 'bind')).toBe(true)
    expect(isBindingPropertyChangeEffective(selectedFields, bindings, 'unbind')).toBe(true)
    expect(selectedFields).toEqual(fieldsSnapshot)
    expect(bindings).toEqual(bindingsSnapshot)
  })
})
