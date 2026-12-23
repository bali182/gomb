import type { HoleSchema } from '../../schemas/hole'
import type {
  BaseAssemblyOperationParamsSchema,
  CloneHoleOperationResultSchema,
  CloneHoleParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { getCloneIdMappings } from './utils/getCloneIdMappings'

export const cloneHole = (
  { assembly, id: idGenerator, name: nameGenerator }: BaseAssemblyOperationParamsSchema,
  { id: holeId }: CloneHoleParamsSchema,
): CloneHoleOperationResultSchema => {
  const sourceHoleIndex = assembly.holes.findIndex((hole) => hole.id === holeId)

  if (sourceHoleIndex < 0) {
    return { assembly, holeId: undefined }
  }

  const idMappings = getCloneIdMappings(assembly, idGenerator)
  const sourceHole = assembly.holes[sourceHoleIndex]
  const usedNames = accessors.assembly(assembly).hole.names()
  const clonedHole: HoleSchema = {
    ...sourceHole,
    id: idMappings[sourceHole.id],
    name: nameGenerator.getByBaseName(sourceHole.name, usedNames),
  }

  return {
    assembly: {
      ...assembly,
      holes: [
        ...assembly.holes.slice(0, sourceHoleIndex + 1),
        clonedHole,
        ...assembly.holes.slice(sourceHoleIndex + 1),
      ],
    },
    holeId: clonedHole.id,
  }
}
