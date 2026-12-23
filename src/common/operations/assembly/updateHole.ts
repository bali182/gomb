import type {
  BaseAssemblyOperationParamsSchema,
  UpdateHoleOperationResultSchema,
  UpdateHoleParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'

export const updateHole = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { hole }: UpdateHoleParamsSchema,
): UpdateHoleOperationResultSchema => {
  const current = accessors.assembly(assembly).optional.hole.byId(hole.id)
  if (!isDefined(current) || current === hole) {
    return { assembly, holeId: undefined }
  }
  return {
    assembly: { ...assembly, holes: assembly.holes.map((candidate) => (candidate.id === hole.id ? hole : candidate)) },
    holeId: hole.id,
  }
}
