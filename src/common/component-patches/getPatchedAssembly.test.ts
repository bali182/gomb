import { describe, expect, it } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import { d } from '../testData'
import { accessors } from '../utils/accessors'
import { getPatchedAssembly } from './getPatchedAssembly'

const fixture = () => {
  const first = d.pocketCluster({ id: 'first', children: ['a', 'front-a'] })
  const second = d.pocketCluster({ id: 'second', children: ['b', 'front-b'] })
  return d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['first', 'second'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [
      first,
      second,
      d.tPocket({ id: 'a' }),
      d.tPocket({ id: 'b' }),
      d.frontPocket({ id: 'front-a', children: ['child'] }),
      d.frontPocket({ id: 'front-b' }),
      d.panel({ id: 'child' }),
    ],
  })
}

describe('getPatchedAssembly', () => {
  it('keeps cluster stitching after the last T-pocket is removed', () => {
    const source = fixture()
    accessors
      .assembly(source)
      .component.childIds('first')
      .splice(0, accessors.assembly(source).component.childIds('first').length, ...['front-a'])
    delete source.components.a
    source.stitchLines = [d.tPocketStitchLine({ id: 'line', targetId: 'first', targetType: 'component' })]
    const snapshot = structuredClone(source)
    const patched = getPatchedAssembly(source, getComputedAssembly(source, defaultStitchingSettings))
    expect(patched.stitchLines).toEqual(source.stitchLines)
    expect(source).toEqual(snapshot)
  })

  it('removes stitching after its target cluster is removed', () => {
    const source = fixture()
    accessors
      .assembly(source)
      .component.childIds(accessors.assembly(source).component.rootPanel().frontFaceId)
      .splice(
        0,
        accessors.assembly(source).component.childIds(accessors.assembly(source).component.rootPanel().frontFaceId)
          .length,
        ...['second'],
      )
    delete source.components.first
    delete source.components.a
    delete source.components['front-a']
    delete source.components.child
    source.stitchLines = [d.tPocketStitchLine({ id: 'line', targetId: 'first', targetType: 'component' })]
    const snapshot = structuredClone(source)
    const patched = getPatchedAssembly(source, getComputedAssembly(source, defaultStitchingSettings))
    expect(patched.stitchLines).toEqual([])
    expect(source).toEqual(snapshot)
  })
})
