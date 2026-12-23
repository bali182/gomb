import type {
  AddPocketOpeningOperationResultSchema,
  AddPocketOpeningParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'

export const addPocketOpening = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { type }: AddPocketOpeningParamsSchema,
): AddPocketOpeningOperationResultSchema => {
  const opening = readonlyFactory.createPocketOpening({
    type,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).pocketOpening.names(),
  })
  return {
    assembly: { ...assembly, pocketOpenings: { ...assembly.pocketOpenings, [opening.id]: opening } },
    pocketOpeningId: opening.id,
  }
}
