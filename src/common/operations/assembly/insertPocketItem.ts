import { areBindingValuesEqual } from '../../logic/bindings/bindingFieldValues'
import type { BaseAssemblyOperationParamsSchema, InsertPocketItemParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { updateComponent } from './updateComponent'

export const insertPocketItem = (
  base: BaseAssemblyOperationParamsSchema,
  { id, pocketId, beforeItemId }: InsertPocketItemParamsSchema,
): AssemblySchema => {
  const { assembly } = base
  const accessor = accessors.assembly(assembly)
  const pocket = accessor.optional.component.pocket(pocketId)
  if (!isDefined(pocket) || !isDefined(accessor.optional.pocketItem.byId(id)) || id === beforeItemId) {
    return assembly
  }

  const remainingItemIds = pocket.itemIds.filter((itemId) => itemId !== id)
  const index = isDefined(beforeItemId) ? remainingItemIds.indexOf(beforeItemId) : remainingItemIds.length
  if (index < 0) {
    return assembly
  }

  const itemIds = [...remainingItemIds.slice(0, index), id, ...remainingItemIds.slice(index)]
  if (areBindingValuesEqual(pocket.itemIds, itemIds)) {
    return assembly
  }
  return updateComponent(base, { component: { ...pocket, itemIds } })
}
