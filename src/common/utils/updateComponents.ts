import type { ComponentSchema } from '../schemas/components'
import type { ComputedComponentSchema } from '../schemas/computed'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from './accessors'
import { isDefined } from './isDefined'

type UpdateComponentsWithoutComputedParams = {
  assembly: AssemblySchema
  mapper: (id: string, component: ComponentSchema) => ComponentSchema
}

type UpdateComponentsWithComputedParams = {
  assembly: AssemblySchema
  computedAssembly: ComputedAssemblySchema
  mapper: (id: string, component: ComponentSchema, computedComponent: ComputedComponentSchema) => ComponentSchema
}

type UpdateComponentsParams = {
  assembly: AssemblySchema
  computedAssembly?: ComputedAssemblySchema
  mapper: (id: string, component: ComponentSchema, computedComponent?: ComputedComponentSchema) => ComponentSchema
}

type UpdateComponents = {
  (params: UpdateComponentsWithComputedParams): AssemblySchema
  (params: UpdateComponentsWithoutComputedParams): AssemblySchema
}

const _updateComponents = ({ assembly, computedAssembly, mapper }: UpdateComponentsParams): AssemblySchema => {
  let components = assembly.components
  const accessor = isDefined(computedAssembly) ? accessors.computedAssembly(computedAssembly) : undefined

  for (const [id, component] of Object.entries(assembly.components)) {
    const updatedComponent = mapper(id, component, accessor?.component?.byId?.(id))
    if (updatedComponent === component) {
      continue
    }
    if (components === assembly.components) {
      components = { ...assembly.components }
    }
    components[id] = updatedComponent
  }

  return components === assembly.components ? assembly : { ...assembly, components }
}

export const updateComponents = _updateComponents as UpdateComponents
