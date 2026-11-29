import { describe, expect, it } from 'vitest'
import type { BindingPropertyChangeSchema } from '../../schemas/bindingEditing'
import { d } from '../../testData'
import { getCommonBindingProperties } from './getCommonBindingProperties'
import { getValidBindingPropertyChanges } from './getValidBindingPropertyChanges'

const first = d.panel({ id: 'first', name: 'First', autoWidth: false, autoHeight: false, autoLayoutGap: false })
const second = d.panel({ id: 'second', name: 'Second', autoWidth: false, autoHeight: false, autoLayoutGap: false })
const source = d.subProject({
  frontFace: d.rootPanelFace({ id: 'root-front', children: ['first', 'second'] }),
  id: 'sub',
  root: d.rootPanel({ id: 'root' }),
  components: [first, second],
})

describe('getValidBindingPropertyChanges', () => {
  it('drops disappeared and disabled properties while preserving valid selections', () => {
    const automatic = { ...second, autoWidth: true }
    const properties = getCommonBindingProperties(source, [first, automatic])
    const changes: BindingPropertyChangeSchema[] = [
      { field: 'width', action: 'bind' },
      { field: 'height', action: 'unbind' },
      { field: 'recessDepth', action: 'bind' },
    ]
    expect(getValidBindingPropertyChanges(properties, changes)).toEqual([{ field: 'height', action: 'unbind' }])
    expect(getValidBindingPropertyChanges([], changes)).toEqual([])
    expect(getValidBindingPropertyChanges(properties, [])).toEqual([])
  })
})
