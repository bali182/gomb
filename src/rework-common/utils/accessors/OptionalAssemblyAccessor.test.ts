import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalAssemblyAccessor } from './OptionalAssemblyAccessor'
import { OptionalBindingAccessor } from './OptionalBindingAccessor'
import { OptionalComponentAccessor } from './OptionalComponentAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'
import { OptionalPocketItemAccessor } from './OptionalPocketItemAccessor'
import { OptionalPocketOpeningAccessor } from './OptionalPocketOpeningAccessor'
import { OptionalStitchLineAccessor } from './OptionalStitchLineAccessor'
import { OptionalStitchLineVisualAccessor } from './OptionalStitchLineVisualAccessor'

describe('OptionalAssemblyAccessor', () => {
  const assembly = d.assembly({ id: 'assembly' })
  const accessor = new OptionalAssemblyAccessor(assembly)

  it('wires the binding accessor', () => {
    expect(accessor.binding).toBeInstanceOf(OptionalBindingAccessor)
  })

  it('wires the pocket-item accessor', () => {
    expect(accessor.pocketItem).toBeInstanceOf(OptionalPocketItemAccessor)
  })

  it('wires the pocket-opening accessor', () => {
    expect(accessor.pocketOpening).toBeInstanceOf(OptionalPocketOpeningAccessor)
  })

  it('wires the component accessor', () => {
    expect(accessor.component).toBeInstanceOf(OptionalComponentAccessor)
  })

  it('wires the stitch-line accessor', () => {
    expect(accessor.stitchLine).toBeInstanceOf(OptionalStitchLineAccessor)
  })

  it('wires the stitch-line-visual accessor', () => {
    expect(accessor.stitchLineVisual).toBeInstanceOf(OptionalStitchLineVisualAccessor)
  })

  it('wires the hole accessor', () => {
    expect(accessor.hole).toBeInstanceOf(OptionalHoleAccessor)
  })
})
