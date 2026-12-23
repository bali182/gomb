import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { accessors } from '../../utils/accessors'
import { deleteComponent } from './deleteComponent'
import { createBaseOperationParams } from './testUtils'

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

describe('deleteComponent', () => {
  it('protects a front pocket while its cluster contains T-pockets and deletes an entire cluster tree', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    expect(deleteComponent(createBaseOperationParams(source), { id: 'front-a' }).assembly).toBe(source)
    const deleted = deleteComponent(createBaseOperationParams(source), { id: 'first' }).assembly
    expect(deleted.components['front-a']).toBeUndefined()
    expect(deleted.components.child).toBeUndefined()
    expect(source).toEqual(snapshot)
  })

  it('deletes a front pocket and its descendants when no T-pockets remain in its cluster', () => {
    const alone = fixture()
    accessors
      .assembly(alone)
      .component.childIds('first')
      .splice(0, accessors.assembly(alone).component.childIds('first').length, ...['front-a'])
    delete alone.components.a
    const before = structuredClone(alone)
    const front = accessors.assembly(alone).component.frontPocket('front-a')

    const { assembly: result, componentIds } = deleteComponent(createBaseOperationParams(alone), { id: front.id })
    expect(componentIds).toEqual(['front-a', 'child'])
    expect(result.components['front-a']).toBeUndefined()
    expect(result.components.child).toBeUndefined()
    expect(accessors.assembly(result).component.pocketCluster('first').children).toEqual([])
    expect(result.components.second).toBe(alone.components.second)
    expect(alone).toEqual(before)
  })
})
