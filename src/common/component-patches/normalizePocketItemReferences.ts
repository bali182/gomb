import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { updateComponents } from '../utils/updateComponents'

export const normalizePocketItemReferences = (
  assembly: AssemblySchema,
  _computedAssembly: ComputedAssemblySchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  return updateComponents({
    assembly,
    mapper: (_id, component) => {
      if (!narrowers.is.pocket(component)) {
        return component
      }
      const seen = new Set<string>()
      const itemIds = component.itemIds.filter((id) => {
        if (seen.has(id) || !isDefined(accessor.optional.pocketItem.byId(id))) {
          return false
        }
        seen.add(id)
        return true
      })
      return itemIds.length === component.itemIds.length ? component : { ...component, itemIds }
    },
  })
}
