import type { AddPocketOpeningParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'

export const addPocketOpening = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  { type }: AddPocketOpeningParamsSchema,
): AssemblySchema => {
  const opening = readonlyFactory.createPocketOpening({
    type,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).pocketOpening.names(),
  })
  return { ...assembly, pocketOpenings: { ...assembly.pocketOpenings, [opening.id]: opening } }
}
