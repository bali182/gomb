import type {
  BaseAssemblyOperationParamsSchema,
  UpdatePocketItemOperationResultSchema,
  UpdatePocketItemParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { comparators } from '../../utils/comparators'
import { isDefined } from '../../utils/isDefined'

export const updatePocketItem = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { pocketItem }: UpdatePocketItemParamsSchema,
): UpdatePocketItemOperationResultSchema => {
  const current = accessors.assembly(assembly).optional.pocketItem.byId(pocketItem.id)
  if (!isDefined(current) || comparators.pocketItem(current, pocketItem)) {
    return { assembly, pocketItemId: undefined }
  }
  return {
    assembly: { ...assembly, pocketItems: { ...assembly.pocketItems, [pocketItem.id]: pocketItem } },
    pocketItemId: pocketItem.id,
  }
}
