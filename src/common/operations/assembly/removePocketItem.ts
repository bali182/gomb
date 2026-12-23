import type {
  BaseAssemblyOperationParamsSchema,
  RemovePocketItemOperationResultSchema,
  RemovePocketItemParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const removePocketItem = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id, pocketId }: RemovePocketItemParamsSchema,
): RemovePocketItemOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const pocket = accessor.optional.component.pocket(pocketId)
  if (!isDefined(pocket) || !isDefined(accessor.optional.pocketItem.byId(id)) || !pocket.itemIds.includes(id)) {
    return { assembly, pocketItemId: undefined, componentId: undefined }
  }

  const itemIds = pocket.itemIds.filter((itemId) => itemId !== id)
  return {
    assembly: { ...assembly, components: { ...assembly.components, [pocketId]: { ...pocket, itemIds } } },
    pocketItemId: id,
    componentId: pocketId,
  }
}
