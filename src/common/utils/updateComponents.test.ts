import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { defaultStitchingSettings } from '../defaultStates'
import { getComputedAssembly } from '../logic/getComputedAssembly'
import type { ComponentSchema } from '../schemas/components'
import type { ComputedComponentSchema } from '../schemas/computed'
import { d } from '../testData'
import { updateComponents } from './updateComponents'

const fixture = () => {
  const root = d.rootPanel({ id: 'root' })
  const panel = d.panel({ id: 'panel' })
  return {
    root,
    panel,
    assembly: d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
      id: 'sub',
      root,
      components: [panel],
    }),
  }
}

describe('updateComponents', () => {
  it('passes no computed component to the plain mapper and retains unchanged references', () => {
    const { assembly, root, panel } = fixture()
    const mapper = vi.fn((_id: string, component: ComponentSchema): ComponentSchema => component)
    const result = updateComponents({ assembly, mapper })
    expect(result).toBe(assembly)
    expect(mapper).toHaveBeenCalledTimes(4)
    expect(mapper).toHaveBeenCalledWith(root.id, root, undefined)
    expect(mapper).toHaveBeenCalledWith(panel.id, panel, undefined)
  })

  it('copies only changed components and leaves the input untouched', () => {
    const { assembly, panel, root } = fixture()
    const snapshot = structuredClone(assembly)
    const result = updateComponents({
      assembly,
      mapper: (id, component) => (id === panel.id ? { ...component, name: 'Renamed' } : component),
    })
    expect(result).not.toBe(assembly)
    expect(result.components).not.toBe(assembly.components)
    expect(result.components.root).toBe(root)
    expect(result.components.panel).toEqual({ ...panel, name: 'Renamed' })
    expect(result.holes).toBe(assembly.holes)
    expect(assembly).toEqual(snapshot)
  })

  it('passes the matching computed component as the third argument', () => {
    const { assembly, root, panel } = fixture()
    const computedAssembly = getComputedAssembly(assembly, defaultStitchingSettings)
    const mapper = vi.fn(
      (_id: string, component: ComponentSchema, _computedComponent: ComputedComponentSchema): ComponentSchema =>
        component,
    )
    expect(updateComponents({ assembly, computedAssembly, mapper })).toBe(assembly)
    expect(mapper).toHaveBeenCalledTimes(4)
    expect(mapper).toHaveBeenCalledWith(root.id, root, computedAssembly.components.root)
    expect(mapper).toHaveBeenCalledWith(panel.id, panel, computedAssembly.components.panel)
  })

  it('infers mapper parameters for both overloads', () => {
    const { assembly } = fixture()
    const computedAssembly = getComputedAssembly(assembly, defaultStitchingSettings)
    updateComponents({
      assembly,
      mapper: (id, component) => {
        expectTypeOf(id).toEqualTypeOf<string>()
        expectTypeOf(component).toEqualTypeOf<ComponentSchema>()
        return component
      },
    })
    updateComponents({
      assembly,
      computedAssembly,
      mapper: (id, component, computedComponent) => {
        expectTypeOf(id).toEqualTypeOf<string>()
        expectTypeOf(component).toEqualTypeOf<ComponentSchema>()
        expectTypeOf(computedComponent).toEqualTypeOf<ComputedComponentSchema>()
        return component
      },
    })
  })
})
