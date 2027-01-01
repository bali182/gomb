import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { AssemblyAccessor } from './AssemblyAccessor'
import { BindingAccessor } from './BindingAccessor'
import { ComponentAccessor } from './ComponentAccessor'
import { HoleAccessor } from './HoleAccessor'
import { OptionalAssemblyAccessor } from './OptionalAssemblyAccessor'
import { PocketItemAccessor } from './PocketItemAccessor'
import { PocketOpeningAccessor } from './PocketOpeningAccessor'
import { StitchLineAccessor } from './StitchLineAccessor'
import { StitchLineVisualAccessor } from './StitchLineVisualAccessor'

describe('AssemblyAccessor', () => {
  const assembly = d.assembly({ id: 'assembly' })
  const accessor = new AssemblyAccessor(assembly)

  it('exposes the supplied assembly as root', () => {
    expect(accessor.root).toBe(assembly)
  })

  it('wires the binding accessor', () => {
    expect(accessor.binding).toBeInstanceOf(BindingAccessor)
  })

  it('wires the pocket-item accessor', () => {
    expect(accessor.pocketItem).toBeInstanceOf(PocketItemAccessor)
  })

  it('wires the pocket-opening accessor', () => {
    expect(accessor.pocketOpening).toBeInstanceOf(PocketOpeningAccessor)
  })

  it('wires the component accessor', () => {
    expect(accessor.component).toBeInstanceOf(ComponentAccessor)
  })

  it('wires the stitch-line accessor', () => {
    expect(accessor.stitchLine).toBeInstanceOf(StitchLineAccessor)
  })

  it('wires the stitch-line-visual accessor', () => {
    expect(accessor.stitchLineVisual).toBeInstanceOf(StitchLineVisualAccessor)
  })

  it('wires the hole accessor', () => {
    expect(accessor.hole).toBeInstanceOf(HoleAccessor)
  })

  it('wires the optional accessor', () => {
    expect(accessor.optional).toBeInstanceOf(OptionalAssemblyAccessor)
  })

  it('exposes the same source objects through strict and optional accessors', () => {
    const root = d.panel({ id: 'root' })
    const hole = d.hole({
      id: 'hole',
      target: { type: 'component-face', id: 'root', face: 'front' },
    })
    const stitchLine = d.componentBoundsStitchLine({
      id: 'line',
      target: { type: 'component', id: 'root' },
    })
    const source = d.assembly({
      id: 'assembly',
      root: 'root',
      components: [root],
      holes: [hole],
      stitchLines: [stitchLine],
    })
    const reader = new AssemblyAccessor(source)
    expect(reader.component.byId('root')).toBe(reader.optional.component.byId('root'))
    expect(reader.hole.byId('hole')).toBe(reader.optional.hole.byId('hole'))
    expect(reader.stitchLine.byId('line')).toBe(reader.optional.stitchLine.byId('line'))
    expect(reader.stitchLine.byOwner('root')).toBe(reader.optional.stitchLine.byOwner('root'))
  })

  it('does not mutate the assembly while reading through strict and optional accessors', () => {
    const root = d.panel({ id: 'root' })
    const hole = d.hole({
      id: 'hole',
      target: { type: 'component-face', id: 'root', face: 'front' },
    })
    const source = d.assembly({
      id: 'assembly',
      root: 'root',
      components: [root],
      holes: [hole],
    })
    const before = structuredClone(source)
    const reader = new AssemblyAccessor(source)
    reader.component.byId('root')
    reader.optional.component.byId('root')
    reader.hole.byId('hole')
    reader.optional.hole.byId('hole')
    expect(source).toEqual(before)
  })
})
