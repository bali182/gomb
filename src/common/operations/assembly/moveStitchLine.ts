import type {
  BaseAssemblyOperationParamsSchema,
  MoveStitchLineOperationResultSchema,
  MoveStitchLineParamsSchema,
} from '../../schemas/operations'
import type { StitchLineSchema } from '../../schemas/stitching'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canAddStitchLine } from './utils/componentRules'

export const moveStitchLine = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  params: MoveStitchLineParamsSchema,
): MoveStitchLineOperationResultSchema => {
  const accessor = accessors.assembly(assembly)
  const stitchLine = accessor.optional.stitchLine.byId(params.id)

  if (!isDefined(stitchLine)) {
    return { assembly, stitchLineId: undefined }
  }

  switch (params.targetType) {
    case 'hole': {
      const targetHole = accessor.optional.hole.byId(params.targetId)
      if (!narrowers.is.componentBoundsStitchLine(stitchLine) || !isDefined(targetHole)) {
        return { assembly, stitchLineId: undefined }
      }
      return updateStitchLine(assembly, { ...stitchLine, targetType: params.targetType, targetId: params.targetId })
    }
    case 'component': {
      const targetComponent = accessor.optional.component.byId(params.targetId)
      if (!isDefined(targetComponent)) {
        return { assembly, stitchLineId: undefined }
      }
      if (!canAddStitchLine(targetComponent, accessor, stitchLine.type)) {
        return { assembly, stitchLineId: undefined }
      }
      return updateStitchLine(assembly, { ...stitchLine, targetType: params.targetType, targetId: params.targetId })
    }
  }
}

const updateStitchLine = (
  assembly: AssemblySchema,
  stitchLine: StitchLineSchema,
): MoveStitchLineOperationResultSchema => {
  return {
    assembly: {
      ...assembly,
      stitchLines: assembly.stitchLines.map((candidate) => (candidate.id === stitchLine.id ? stitchLine : candidate)),
    },
    stitchLineId: stitchLine.id,
  }
}
