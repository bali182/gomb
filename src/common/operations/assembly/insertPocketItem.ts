import { areBindingValuesEqual } from '../../logic/bindings/bindingFieldValues'
import type {
  BaseAssemblyOperationParamsSchema,
  InsertPocketItemOperationResultSchema,
  InsertPocketItemParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const insertPocketItem = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id, componentId, beforeItemId }: InsertPocketItemParamsSchema,
): InsertPocketItemOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const target = accessor.optional.component.byId(componentId)
  if (!isDefined(target) || !isDefined(accessor.optional.pocketItem.byId(id))) {
    return { assembly, pocketItemId: undefined, componentIds: [] }
  }

  if (narrowers.is.pocket(target)) {
    const itemIds = getNextPocketItemIds(target.itemIds, id, beforeItemId)
    if (itemIds === target.itemIds) {
      return { assembly, pocketItemId: undefined, componentIds: [] }
    }
    return {
      assembly: { ...assembly, components: { ...assembly.components, [componentId]: { ...target, itemIds } } },
      pocketItemId: id,
      componentIds: [componentId],
    }
  }

  const descendantIds = new Set(accessor.component.descendantIds(componentId))
  const componentIds: string[] = []
  const updated = updateComponents({
    assembly,
    mapper: (idOfComponent, component) => {
      if (!descendantIds.has(idOfComponent) || !narrowers.is.pocket(component)) {
        return component
      }
      const itemIds = getNextPocketItemIds(component.itemIds, id)
      if (itemIds === component.itemIds) {
        return component
      }
      componentIds.push(idOfComponent)
      return { ...component, itemIds }
    },
  })
  return { assembly: updated, pocketItemId: updated === assembly ? undefined : id, componentIds }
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
