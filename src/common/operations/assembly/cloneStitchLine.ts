import type {
  BaseAssemblyOperationParamsSchema,
  CloneStitchLineOperationResultSchema,
  CloneStitchLineParamsSchema,
} from '../../schemas/operations'
import type { StitchLineSchema } from '../../schemas/stitching'
import { accessors } from '../../utils/accessors'
import { getCloneIdMappings } from './utils/getCloneIdMappings'

export const cloneStitchLine = (
  { assembly, id: idGenerator, name: nameGenerator }: BaseAssemblyOperationParamsSchema,
  { id: stitchLineId }: CloneStitchLineParamsSchema,
): CloneStitchLineOperationResultSchema => {
  const sourceStitchLineIndex = assembly.stitchLines.findIndex((stitchLine) => stitchLine.id === stitchLineId)

  if (sourceStitchLineIndex < 0) {
    return { assembly, stitchLineId: undefined }
  }

  const idMappings = getCloneIdMappings(assembly, idGenerator)
  const sourceStitchLine = assembly.stitchLines[sourceStitchLineIndex]
  const usedNames = accessors.assembly(assembly).stitchLine.names()
  const clonedStitchLine: StitchLineSchema = {
    ...sourceStitchLine,
    id: idMappings[sourceStitchLine.id],
    name: nameGenerator.getByBaseName(sourceStitchLine.name, usedNames),
  }

  return {
    assembly: {
      ...assembly,
      stitchLines: [
        ...assembly.stitchLines.slice(0, sourceStitchLineIndex + 1),
        clonedStitchLine,
        ...assembly.stitchLines.slice(sourceStitchLineIndex + 1),
      ],
    },
    stitchLineId: clonedStitchLine.id,
  }
}
