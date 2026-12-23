import type {
  AddHoleOperationResultSchema,
  AddHoleParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'

export const addHole = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  params: AddHoleParamsSchema,
): AddHoleOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const unsupportedOwner =
    accessor.optional.component.pocketCluster(params.targetId) ?? accessor.optional.component.guide(params.targetId)
  if (isDefined(unsupportedOwner)) {
    return { assembly, holeId: undefined }
  }
  const hole = readonlyFactory.createHole({
    componentId: params.targetId,
    forbiddenIds: getAssemblyIds(assembly),
    forbiddenNames: accessors.assembly(assembly).hole.names(),
  })
  return {
    assembly: {
      ...assembly,
      holes: [...assembly.holes, hole],
    },
    holeId: hole.id,
  }
}
