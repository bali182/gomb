import { HoleSchema } from '../../schemas/hole'
import type {
  BaseAssemblyOperationParamsSchema,
  MoveHoleOperationResultSchema,
  MoveHoleParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { canAddHole } from './utils/componentRules'

export const moveHole = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id, targetComponentId }: MoveHoleParamsSchema,
): MoveHoleOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const hole = accessor.optional.hole.byId(id)
  const target = accessor.optional.component.byId(targetComponentId)

  if (!isDefined(hole) || !isDefined(target) || hole.componentId === targetComponentId) {
    return { assembly, holeId: undefined }
  }

  if (!canAddHole(target)) {
    return { assembly, holeId: undefined }
  }
  const newHole: HoleSchema = { ...hole, componentId: targetComponentId }

  return {
    assembly: {
      ...assembly,
      holes: assembly.holes.map((candidate) => (candidate.id === id ? newHole : candidate)),
    },
    holeId: id,
  }
}
