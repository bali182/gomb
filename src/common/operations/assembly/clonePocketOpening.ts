import type { BaseAssemblyOperationParamsSchema, ClonePocketOpeningParamsSchema } from '../../schemas/operations'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { getCloneIdMappings } from './utils/getCloneIdMappings'

export const clonePocketOpening = (
  { assembly, id: idGenerator, name: nameGenerator }: BaseAssemblyOperationParamsSchema,
  { id: openingId }: ClonePocketOpeningParamsSchema,
): AssemblySchema => {
  const source = accessors.assembly(assembly).optional.pocketOpening.byId(openingId)
  if (!isDefined(source)) {
    return assembly
  }
  const idMappings = getCloneIdMappings(assembly, idGenerator)
  const usedNames = accessors.assembly(assembly).pocketOpening.names()
  const cloned: PocketOpeningSchema = {
    ...source,
    id: idMappings[source.id],
    name: nameGenerator.getByBaseName(source.name, usedNames),
  }
  return {
    ...assembly,
    pocketOpenings: {
      ...assembly.pocketOpenings,
      [cloned.id]: cloned,
    },
  }
}
