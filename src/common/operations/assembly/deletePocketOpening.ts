import type { BaseAssemblyOperationParamsSchema, DeletePocketOpeningParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { updateComponents } from '../../utils/updateComponents'

export const deletePocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: DeletePocketOpeningParamsSchema,
): AssemblySchema => {
  if (
    id === assembly.defaultPocketOpening ||
    !isDefined(accessors.assembly(assembly).optional.pocketOpening.byId(id))
  ) {
    return assembly
  }
  const pocketOpenings = { ...assembly.pocketOpenings }
  delete pocketOpenings[id]
  const updatedAssembly = updateComponents({
    assembly,
    mapper: (_id, component) =>
      narrowers.is.pocket(component) && component.openingId === id
        ? { ...component, openingId: assembly.defaultPocketOpening }
        : component,
  })
  return { ...updatedAssembly, pocketOpenings }
}
