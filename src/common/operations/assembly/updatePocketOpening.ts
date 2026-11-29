import type { BaseAssemblyOperationParamsSchema, UpdatePocketOpeningParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const updatePocketOpening = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { opening }: UpdatePocketOpeningParamsSchema,
): AssemblySchema => {
  const current = accessors.assembly(assembly).optional.pocketOpening.byId(opening.id)
  if (!isDefined(current) || current.type !== opening.type || current === opening) {
    return assembly
  }
  return { ...assembly, pocketOpenings: { ...assembly.pocketOpenings, [opening.id]: opening } }
}
