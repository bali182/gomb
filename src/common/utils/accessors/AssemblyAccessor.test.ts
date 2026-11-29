import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { accessors } from './index'

describe('AssemblyAccessor', () => {
  it('exposes matching strict and optional objects without changing the source model', () => {
    const stitchLine = d.componentBoundsStitchLine({ id: 'line', targetType: 'component', targetId: 'root-front' })
    const hole = d.hole({ id: 'hole', componentId: 'root-front' })
    const assembly = d.assembly({
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      holes: [hole],
      stitchLines: [stitchLine],
    })
    const snapshot = structuredClone(assembly)
    const accessor = accessors.assembly(assembly)
    expect(accessor.component.byId('root')).toBe(accessor.optional.component.byId('root'))
    expect(accessor.hole.byId('hole')).toBe(accessor.optional.hole.byId('hole'))
    expect(accessor.stitchLine.byId('line')).toBe(accessor.optional.stitchLine.byId('line'))
    expect(accessor.stitchLine.byOwner('root-front')).toBe(accessor.optional.stitchLine.byOwner('root-front'))
    expect(assembly).toEqual(snapshot)
  })
})
