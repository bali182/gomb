import type { AddHoleParamsSchema, BaseAssemblyOperationParamsSchema } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'

export const addHole = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  params: AddHoleParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const unsupportedOwner =
    accessor.optional.component.pocketCluster(params.targetId) ?? accessor.optional.component.guide(params.targetId)
  if (isDefined(unsupportedOwner)) {
    return assembly
  }
  const hole = readonlyFactory.createHole({
    componentId: params.targetId,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).hole.names(),
  })
  return {
    ...assembly,
    holes: [...assembly.holes, hole],
  }
}
