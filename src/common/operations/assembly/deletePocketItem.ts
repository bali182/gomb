import type { BaseAssemblyOperationParamsSchema, DeletePocketItemParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const deletePocketItem = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeletePocketItemParamsSchema,
): AssemblySchema => {
  if (!isDefined(accessors.assembly(assembly).optional.pocketItem.byId(id))) {
    return assembly
  }
  const pocketItems = { ...assembly.pocketItems }
  delete pocketItems[id]
  const updatedAssembly = updateComponents({
    assembly,
    mapper: (_id, component) => {
      if (!narrowers.is.pocket(component) || !component.itemIds.includes(id)) {
        return component
      }
      return { ...component, itemIds: component.itemIds.filter((itemId) => itemId !== id) }
    },
  })
  return { ...updatedAssembly, pocketItems }
}
