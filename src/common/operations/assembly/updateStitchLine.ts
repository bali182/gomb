import type {
  BaseAssemblyOperationParamsSchema,
  UpdateStitchLineOperationResultSchema,
  UpdateStitchLineParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const updateStitchLine = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { stitchLine }: UpdateStitchLineParamsSchema,
): UpdateStitchLineOperationResultSchema => {
  const current = accessors.assembly(assembly).optional.stitchLine.byId(stitchLine.id)
  if (!isDefined(current) || current === stitchLine) {
    return { assembly, stitchLineId: undefined }
  }
  return {
    assembly: {
      ...assembly,
      stitchLines: assembly.stitchLines.map((candidate) => (candidate.id === stitchLine.id ? stitchLine : candidate)),
    },
    stitchLineId: stitchLine.id,
  }
}
