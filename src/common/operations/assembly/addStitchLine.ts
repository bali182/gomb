import type { StitchLineSideOrCornerField } from '../../logic/stitching/stitchLineSidesAndCorners'
import type { PocketOrientationSchema } from '../../schemas/components'
import type {
  AddStitchLineOperationResultSchema,
  AddStitchLineParamsSchema,
  BaseAssemblyOperationParamsSchema,
} from '../../schemas/operations'
import { StitchLineSchema } from '../../schemas/stitching'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'

const POCKET_OPENING_STITCH_FIELDS: Record<PocketOrientationSchema, readonly StitchLineSideOrCornerField[]> = {
  up: ['top', 'topLeftCorner', 'topRightCorner'],
  right: ['right', 'topRightCorner', 'bottomRightCorner'],
  down: ['bottom', 'bottomLeftCorner', 'bottomRightCorner'],
  left: ['left', 'topLeftCorner', 'bottomLeftCorner'],
}

export const addStitchLine = (
  { assembly, readonlyFactory }: BaseAssemblyOperationParamsSchema,
  params: AddStitchLineParamsSchema,
): AddStitchLineOperationResultSchema => {
  const forbiddenIds = getAssemblyIds(assembly)
  const forbiddenNames = accessors.assembly(assembly).stitchLine.names()
  let stitchLine: StitchLineSchema
  switch (params.targetType) {
    case 'hole':
      stitchLine = readonlyFactory.createComponentBoundsStitchLine({
        targetId: params.targetId,
        targetType: 'hole',
        forbiddenIds,
        forbiddenNames,
      })
      break
    case 'component':
      stitchLine = readonlyFactory.createStitchLine({
        type: params.type,
        targetId: params.targetId,
        targetType: 'component',
        forbiddenIds,
        forbiddenNames,
      })
      break
  }
  if (stitchLine.targetType === 'component' && narrowers.is.componentBoundsStitchLine(stitchLine)) {
    const accessor = accessors.assembly(assembly)
    const target = accessor.optional.component.byId(stitchLine.targetId)
    const targetParent = isDefined(target) ? accessor.optional.component.parent(target.id) : undefined
    const referenceCluster = [target, targetParent].filter(isDefined).find(narrowers.is.pocketCluster)
    if (isDefined(referenceCluster)) {
      for (const field of POCKET_OPENING_STITCH_FIELDS[referenceCluster.orientation]) {
        stitchLine[field] = false
      }
    }
  }
  return {
    assembly: {
      ...assembly,
      stitchLines: [...assembly.stitchLines, stitchLine],
    },
    stitchLineId: stitchLine.id,
  }
}
