import { describe, expect, it } from 'vitest'
import type { BindingSchema } from '../schemas/bindings'
import { d } from '../testData'
import { deleteEmptyBindings } from './deleteEmptyBindings'

const linked: BindingSchema = {
  id: 'linked',
  type: 'equal-binding',
  fields: [{ id: 'root-width', type: 'root-panel-binding-field', modelId: 'root', field: 'width' }],
}

describe('deleteEmptyBindings', () => {
  it('removes empty bindings and keeps a binding with one field', () => {
    const source = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root' }),
      bindings: { linked, empty: { id: 'empty', type: 'equal-binding', fields: [] } },
    })
    const result = deleteEmptyBindings(source)

    expect(result.bindings).toEqual({ linked })
    expect(result.bindings.linked).toBe(linked)
    expect(source.bindings.empty.fields).toEqual([])
  })

  it('keeps the assembly reference when there are no empty bindings', () => {
    const source = d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }), bindings: { linked } })
    expect(deleteEmptyBindings(source)).toBe(source)
  })
})
