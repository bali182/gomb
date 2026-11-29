import type { AttachPocketOpeningParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const attachPocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { openingId, componentId }: AttachPocketOpeningParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const targetComponent = accessor.optional.component.byId(componentId)
  if (!isDefined(targetComponent) || !isDefined(accessor.optional.pocketOpening.byId(openingId))) {
    return assembly
  }
  if (narrowers.is.pocket(targetComponent)) {
    return updateComponents({
      assembly,
      mapper: (id, component) =>
        id === componentId && narrowers.is.pocket(component) && component.openingId !== openingId
          ? { ...component, openingId }
          : component,
    })
  }
  const componentIds = new Set(accessor.component.descendantIds(componentId, true))
  return updateComponents({
    assembly,
    mapper: (id, component) =>
      componentIds.has(id) && narrowers.is.pocket(component) && component.openingId !== openingId
        ? { ...component, openingId }
        : component,
  })
}
