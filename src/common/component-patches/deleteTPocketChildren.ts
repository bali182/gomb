import { ComponentSchema } from '../schemas/components'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { narrowers } from '../utils/narrowers'

export const deleteTPocketChildren = (assembly: AssemblySchema, _computed: ComputedAssemblySchema): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const deleted = new Set<string>()
  const parents = new Set<string>()
  for (const component of Object.values(assembly.components)) {
    if (!narrowers.is.tPocket(component) || component.children.length === 0) {
      continue
    }
    parents.add(component.id)
    for (const childId of accessor.component.descendantIds(component.id)) {
      deleted.add(childId)
    }
  }
  if (parents.size === 0) {
    return assembly
  }
  return {
    ...assembly,
    components: Object.fromEntries(
      Object.entries(assembly.components)
        .filter(([id]) => !deleted.has(id))
        .map(([id, component]): [string, ComponentSchema] => [
          id,
          parents.has(id) && narrowers.is.tPocket(component) ? { ...component, children: [] } : component,
        ]),
    ),
  }
}
