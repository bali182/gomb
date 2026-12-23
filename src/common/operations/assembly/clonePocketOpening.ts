import type {
  BaseAssemblyOperationParamsSchema,
  ClonePocketOpeningOperationResultSchema,
  ClonePocketOpeningParamsSchema,
} from '../../schemas/operations'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { getCloneIdMappings } from './utils/getCloneIdMappings'

export const clonePocketOpening = (
  { assembly, id: idGenerator, name: nameGenerator }: BaseAssemblyOperationParamsSchema,
  { id: openingId }: ClonePocketOpeningParamsSchema,
): ClonePocketOpeningOperationResultSchema => {
  const source = accessors.assembly(assembly).optional.pocketOpening.byId(openingId)
  if (!isDefined(source)) {
    return { assembly, pocketOpeningId: undefined }
  }
  const idMappings = getCloneIdMappings(assembly, idGenerator)
  const usedNames = accessors.assembly(assembly).pocketOpening.names()
  const cloned: PocketOpeningSchema = {
    ...source,
    id: idMappings[source.id],
    name: nameGenerator.getByBaseName(source.name, usedNames),
  }
  return {
    assembly: {
      ...assembly,
      pocketOpenings: {
        ...assembly.pocketOpenings,
        [cloned.id]: cloned,
      },
    },
    pocketOpeningId: cloned.id,
  }
}
