import type { BaseAssemblyOperationParamsSchema, RemovePocketItemParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { updateComponent } from './updateComponent'

export const removePocketItem = (
  base: BaseAssemblyOperationParamsSchema,
  { id, pocketId }: RemovePocketItemParamsSchema,
): AssemblySchema => {
  const { assembly } = base
  const accessor = accessors.assembly(assembly)
  const pocket = accessor.optional.component.pocket(pocketId)
  if (!isDefined(pocket) || !isDefined(accessor.optional.pocketItem.byId(id)) || !pocket.itemIds.includes(id)) {
    return assembly
  }

  const itemIds = pocket.itemIds.filter((itemId) => itemId !== id)
  return updateComponent(base, { component: { ...pocket, itemIds } })
}
