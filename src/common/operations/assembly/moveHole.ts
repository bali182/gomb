import { HoleSchema } from '../../schemas/hole'
import type { BaseAssemblyOperationParamsSchema, MoveHoleParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { canAddHole } from './utils/componentRules'

export const moveHole = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { id, targetComponentId }: MoveHoleParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const hole = accessor.optional.hole.byId(id)
  const target = accessor.optional.component.byId(targetComponentId)

  if (!isDefined(hole) || !isDefined(target) || hole.componentId === targetComponentId) {
    return assembly
  }

  if (!canAddHole(target)) {
    return assembly
  }
  const newHole: HoleSchema = { ...hole, componentId: targetComponentId }

  return {
    ...assembly,
    holes: assembly.holes.map((candidate) => (candidate.id === id ? newHole : candidate)),
  }
}
