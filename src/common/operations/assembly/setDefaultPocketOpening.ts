import type { BaseAssemblyOperationParamsSchema, SetDefaultPocketOpeningParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const setDefaultPocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id }: SetDefaultPocketOpeningParamsSchema,
): AssemblySchema => {
  if (
    assembly.defaultPocketOpening === id ||
    !isDefined(accessors.assembly(assembly).optional.pocketOpening.byId(id))
  ) {
    return assembly
  }
  return { ...assembly, defaultPocketOpening: id }
}
