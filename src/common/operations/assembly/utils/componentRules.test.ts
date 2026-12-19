import { describe, expect, it } from 'vitest'
import { d } from '../../../testData'
import { accessors } from '../../../utils/accessors'
import {
  canAddChild,
  canAddStitchLine,
  canCloneComponent,
  canDeleteComponent,
  canMoveComponent,
} from './componentRules'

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

describe('canAddChild', () => {
  it('leaves child type and duplicate front restrictions to the component rules', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    expect(canAddChild(source.components.first, 't-pocket', accessor)).toBe(true)
    expect(canAddChild(source.components.first, 'front-pocket', accessor)).toBe(false)
    expect(canAddChild(source.components.first, 'panel', accessor)).toBe(false)
    expect(canAddChild(source.components.a, 'panel', accessor)).toBe(false)
  })
  it('only permits adding a front pocket while a cluster has no front pocket', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    source.components.empty = d.pocketCluster({ id: 'empty' })
    accessor.component.childIds(accessor.component.rootPanel().frontFaceId).push('empty')
    const cluster = source.components.empty
    expect(canAddChild(cluster, 't-pocket', accessor)).toBe(false)
    expect(canAddChild(cluster, 'front-pocket', accessor)).toBe(true)
    expect(canAddChild(cluster, 'panel', accessor)).toBe(false)
    source.components.empty = { ...source.components.empty, children: ['new-front'] }
    source.components['new-front'] = d.frontPocket({ id: 'new-front' })
    expect(canAddChild(source.components.empty, 't-pocket', accessor)).toBe(true)
    expect(canAddChild(source.components.empty, 'front-pocket', accessor)).toBe(false)
  })
  it('also rejects T-pockets when existing children contain no front pocket', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    accessor.component.childIds('first').splice(0, accessor.component.childIds('first').length, ...['a'])
    expect(canAddChild(source.components.first, 't-pocket', accessor)).toBe(false)
    expect(canAddChild(source.components.first, 'front-pocket', accessor)).toBe(true)
  })
})

describe('canAddStitchLine', () => {
  it('permits stitching only on supported components and clusters with a front pocket', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    const empty = d.pocketCluster({ id: 'empty' })
    const withoutFront = d.pocketCluster({ id: 'without-front', children: ['a'] })
    expect(canAddStitchLine(empty, accessor, 'component-bounds-stitch-line')).toBe(false)
    expect(canAddStitchLine(withoutFront, accessor, 'component-bounds-stitch-line')).toBe(false)
    expect(canAddStitchLine(source.components.first, accessor, 'component-bounds-stitch-line')).toBe(true)
    expect(canAddStitchLine(source.components['front-a'], accessor, 'component-bounds-stitch-line')).toBe(true)
    expect(canAddStitchLine(source.components.a, accessor, 't-pocket-stitch-line')).toBe(true)
    expect(canAddStitchLine(source.components['root-front'], accessor, 'component-bounds-stitch-line')).toBe(true)
    expect(canAddStitchLine(source.components.child, accessor, 'component-bounds-stitch-line')).toBe(true)
  })
  it('permits both stitch types on a populated pocket cluster', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    expect(canAddStitchLine(source.components.first, accessor, 't-pocket-stitch-line')).toBe(true)
    expect(canAddStitchLine(source.components.first, accessor, 'component-bounds-stitch-line')).toBe(true)
  })
})

describe('canDeleteComponent', () => {
  it('protects a front pocket while its cluster contains T-pockets', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    expect(canDeleteComponent(accessor.component.frontPocket('front-a'), accessor)).toBe(false)
  })
  it('permits deleting a lone front pocket', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    accessor.component.childIds('first').splice(0, accessor.component.childIds('first').length, ...['front-a'])
    delete source.components.a
    expect(canDeleteComponent(accessor.component.frontPocket('front-a'), accessor)).toBe(true)
  })
})

describe('canCloneComponent', () => {
  it('keeps a lone front pocket uncloneable', () => {
    const source = fixture()
    accessors
      .assembly(source)
      .component.childIds('first')
      .splice(0, accessors.assembly(source).component.childIds('first').length, ...['front-a'])
    delete source.components.a
    expect(canCloneComponent(accessors.assembly(source).component.frontPocket('front-a'))).toBe(false)
  })
})

describe('canMoveComponent', () => {
  it('only permits moving T-pockets into a cluster after its front pocket exists', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    source.components.empty = d.pocketCluster({ id: 'empty' })
    accessor.component.childIds(accessor.component.rootPanel().frontFaceId).push('empty')
    expect(canMoveComponent(accessor, { id: 'a', targetParentId: 'empty', beforeComponentId: undefined })).toBe(false)
    source.components.empty = { ...source.components.empty, children: ['new-front'] }
    source.components['new-front'] = d.frontPocket({ id: 'new-front' })
    expect(canMoveComponent(accessor, { id: 'a', targetParentId: 'empty', beforeComponentId: 'new-front' })).toBe(true)
  })
  it('keeps lone front pockets and the root immovable', () => {
    const source = fixture()
    const accessor = accessors.assembly(source)
    source.components.empty = d.pocketCluster({ id: 'empty' })
    accessor.component.childIds(accessor.component.rootPanel().frontFaceId).push('empty')
    accessor.component.childIds('first').splice(0, accessor.component.childIds('first').length, ...['front-a'])
    delete source.components.a
    const snapshot = structuredClone(source)
    const move = { id: 'front-a', targetParentId: 'empty', beforeComponentId: undefined }
    expect(canMoveComponent(accessor, move)).toBe(false)
    expect(canMoveComponent(accessor, { ...move, id: source.root })).toBe(false)
    expect(source).toEqual(snapshot)
  })
})
