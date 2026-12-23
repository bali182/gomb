import type {
  BaseAssemblyOperationParamsSchema,
  DeletePocketItemOperationResultSchema,
  DeletePocketItemParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const deletePocketItem = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeletePocketItemParamsSchema,
): DeletePocketItemOperationResultSchema => {
  if (!isDefined(accessors.assembly(assembly).optional.pocketItem.byId(id))) {
    return { assembly, pocketItemId: undefined, componentIds: [] }
  }
  const pocketItems = { ...assembly.pocketItems }
  delete pocketItems[id]
  const componentIds: string[] = []
  const updatedAssembly = updateComponents({
    assembly,
    mapper: (componentId, component) => {
      if (!narrowers.is.pocket(component) || !component.itemIds.includes(id)) {
        return component
      }
      componentIds.push(componentId)
      return { ...component, itemIds: component.itemIds.filter((itemId) => itemId !== id) }
    },
  })
  return { assembly: { ...updatedAssembly, pocketItems }, pocketItemId: id, componentIds }
}
