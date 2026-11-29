import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import { d } from '../testData'
import { accessors } from '../utils/accessors'
import { deleteTPocketChildren } from './deleteTPocketChildren'
describe('deleteTPocketChildren', () => {
  it('only removes the unsupported data it owns and is idempotent', () => {
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [
        d.pocketCluster({ id: 'cluster', children: ['t', 'front'] }),
        d.tPocket({ id: 't', children: ['child'] }),
        d.frontPocket({ id: 'front' }),
        d.panel({ id: 'child', children: ['nested'] }),
        d.panel({ id: 'nested' }),
      ],
    })
    const before = structuredClone(source)
    const computed = getComputedAssembly(source, defaultStitchingSettings)
    const result = deleteTPocketChildren(source, computed)
    expect(result.components.child).toBeUndefined()
    expect(result.components.nested).toBeUndefined()
    expect(accessors.assembly(result).component.childIds('t')).toEqual([])
    expect(result.components.front).toBe(source.components.front)
    expect(deleteTPocketChildren(result, computed)).toBe(result)
    expect(source).toEqual(before)
  })
})
