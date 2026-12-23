import type {
  BaseAssemblyOperationParamsSchema,
  UpdatePocketOpeningOperationResultSchema,
  UpdatePocketOpeningParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const updatePocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { opening }: UpdatePocketOpeningParamsSchema,
): UpdatePocketOpeningOperationResultSchema => {
  const current = accessors.assembly(assembly).optional.pocketOpening.byId(opening.id)
  if (!isDefined(current) || current.type !== opening.type || current === opening) {
    return { assembly, pocketOpeningId: undefined }
  }
  return {
    assembly: { ...assembly, pocketOpenings: { ...assembly.pocketOpenings, [opening.id]: opening } },
    pocketOpeningId: opening.id,
  }
}
