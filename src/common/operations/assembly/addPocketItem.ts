import type {
  AddPocketItemOperationResultSchema,
  AddPocketItemParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'

export const addPocketItem = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  params: AddPocketItemParamsSchema,
): AddPocketItemOperationResultSchema => {
  const pocketItem = readonlyFactory.createPocketItem({
    ...params,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).pocketItem.names(),
  })
  return {
    assembly: { ...assembly, pocketItems: { ...assembly.pocketItems, [pocketItem.id]: pocketItem } },
    pocketItemId: pocketItem.id,
  }
}
