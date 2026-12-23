import type {
  BaseAssemblyOperationParamsSchema,
  SetDefaultPocketOpeningOperationResultSchema,
  SetDefaultPocketOpeningParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const setDefaultPocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: SetDefaultPocketOpeningParamsSchema,
): SetDefaultPocketOpeningOperationResultSchema => {
  if (
    assembly.defaultPocketOpening === id ||
    !isDefined(accessors.assembly(assembly).optional.pocketOpening.byId(id))
  ) {
    return { assembly, pocketOpeningId: undefined }
  }
  return { assembly: { ...assembly, defaultPocketOpening: id }, pocketOpeningId: id }
}
