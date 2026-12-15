import type { AddPocketItemParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'

export const addPocketItem = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  params: AddPocketItemParamsSchema,
): AssemblySchema => {
  const pocketItem = readonlyFactory.createPocketItem({
    ...params,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).pocketItem.names(),
  })
  return { ...assembly, pocketItems: { ...assembly.pocketItems, [pocketItem.id]: pocketItem } }
}
