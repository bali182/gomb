import { areBindingValuesEqual } from '../../logic/bindings/bindingFieldValues'
import type { BaseAssemblyOperationParamsSchema, InsertPocketItemParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'
import { updateComponent } from './updateComponent'

export const insertPocketItem = (
  base: BaseAssemblyOperationParamsSchema,
  { id, componentId, beforeItemId }: InsertPocketItemParamsSchema,
): AssemblySchema => {
  const { assembly } = base
  const accessor = accessors.assembly(assembly)
  const target = accessor.optional.component.byId(componentId)
  if (!isDefined(target) || !isDefined(accessor.optional.pocketItem.byId(id))) {
    return assembly
  }

  if (narrowers.is.pocket(target)) {
    const itemIds = getNextPocketItemIds(target.itemIds, id, beforeItemId)
    return itemIds === target.itemIds ? assembly : updateComponent(base, { component: { ...target, itemIds } })
  }

  const descendantIds = new Set(accessor.component.descendantIds(componentId))
  return updateComponents({
    assembly,
    mapper: (idOfComponent, component) => {
      if (!descendantIds.has(idOfComponent) || !narrowers.is.pocket(component)) {
        return component
      }
      const itemIds = getNextPocketItemIds(component.itemIds, id)
      return itemIds === component.itemIds ? component : { ...component, itemIds }
    },
  })
}

const getNextPocketItemIds = (itemIds: string[], id: string, beforeItemId?: string): string[] => {
  if (id === beforeItemId) {
    return itemIds
  }
  const remainingItemIds = itemIds.filter((itemId) => itemId !== id)
  const index = isDefined(beforeItemId) ? remainingItemIds.indexOf(beforeItemId) : remainingItemIds.length
  if (index < 0) {
    return itemIds
  }

  const nextItemIds = [...remainingItemIds.slice(0, index), id, ...remainingItemIds.slice(index)]
  return areBindingValuesEqual(itemIds, nextItemIds) ? itemIds : nextItemIds
}
