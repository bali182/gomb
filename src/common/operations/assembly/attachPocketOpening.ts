import type {
  AttachPocketOpeningOperationResultSchema,
  AttachPocketOpeningParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const attachPocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { openingId, componentId }: AttachPocketOpeningParamsSchema,
): AttachPocketOpeningOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const targetComponent = accessor.optional.component.byId(componentId)
  if (!isDefined(targetComponent) || !isDefined(accessor.optional.pocketOpening.byId(openingId))) {
    return { assembly, pocketOpeningId: undefined, componentIds: [] }
  }

  const targets = new Set(
    narrowers.is.pocket(targetComponent) ? [componentId] : accessor.component.descendantIds(componentId, true),
  )
  const componentIds: string[] = []
  const updated = updateComponents({
    assembly,
    mapper: (id, component) => {
      if (!targets.has(id) || !narrowers.is.pocket(component) || component.openingId === openingId) {
        return component
      }
      componentIds.push(id)
      return { ...component, openingId }
    },
  })
  return { assembly: updated, pocketOpeningId: updated === assembly ? undefined : openingId, componentIds }
}
