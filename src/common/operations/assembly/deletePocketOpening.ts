import type {
  BaseAssemblyOperationParamsSchema,
  DeletePocketOpeningOperationResultSchema,
  DeletePocketOpeningParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const deletePocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeletePocketOpeningParamsSchema,
): DeletePocketOpeningOperationResultSchema => {
  if (
    id === assembly.defaultPocketOpening ||
    !isDefined(accessors.assembly(assembly).optional.pocketOpening.byId(id))
  ) {
    return { assembly, pocketOpeningId: undefined, componentIds: [] }
  }
  const pocketOpenings = { ...assembly.pocketOpenings }
  delete pocketOpenings[id]
  const componentIds: string[] = []
  const updatedAssembly = updateComponents({
    assembly,
    mapper: (componentId, component) => {
      if (!narrowers.is.pocket(component) || component.openingId !== id) {
        return component
      }
      componentIds.push(componentId)
      return { ...component, openingId: assembly.defaultPocketOpening }
    },
  })
  return { assembly: { ...updatedAssembly, pocketOpenings }, pocketOpeningId: id, componentIds }
}
