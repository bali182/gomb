import type { BaseAssemblyOperationParamsSchema, UpdatePocketItemParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { comparators } from '../../utils/comparators'
import { isDefined } from '../../utils/isDefined'

export const updatePocketItem = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { pocketItem }: UpdatePocketItemParamsSchema,
): AssemblySchema => {
  const current = accessors.assembly(assembly).optional.pocketItem.byId(pocketItem.id)
  if (!isDefined(current) || comparators.pocketItem(current, pocketItem)) {
    return assembly
  }
  return { ...assembly, pocketItems: { ...assembly.pocketItems, [pocketItem.id]: pocketItem } }
}
