import type { BaseAssemblyOperationParamsSchema, MoveStitchLineParamsSchema } from '../../schemas/operations'
import type { StitchLineSchema } from '../../schemas/stitching'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { canAddStitchLine } from './utils/componentRules'

export const moveStitchLine = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  params: MoveStitchLineParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const stitchLine = accessor.optional.stitchLine.byId(params.id)

  if (!isDefined(stitchLine)) {
    return assembly
  }

  switch (params.targetType) {
    case 'hole': {
      const targetHole = accessor.optional.hole.byId(params.targetId)
      if (!narrowers.is.componentBoundsStitchLine(stitchLine) || !isDefined(targetHole)) {
        return assembly
      }
      return updateStitchLine(assembly, { ...stitchLine, targetType: params.targetType, targetId: params.targetId })
    }
    case 'component': {
      const targetComponent = accessor.optional.component.byId(params.targetId)
      if (!isDefined(targetComponent)) {
        return assembly
      }
      if (!canAddStitchLine(targetComponent, assembly, stitchLine.type)) {
        return assembly
      }
      return updateStitchLine(assembly, { ...stitchLine, targetType: params.targetType, targetId: params.targetId })
    }
  }
}

const updateStitchLine = (assembly: AssemblySchema, stitchLine: StitchLineSchema): AssemblySchema => {
  return {
    ...assembly,
    stitchLines: assembly.stitchLines.map((candidate) => (candidate.id === stitchLine.id ? stitchLine : candidate)),
  }
}
