import type { StitchLineSchema } from '../schemas/stitching'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'

export const deleteOrphanedStitchLines = (
  assembly: AssemblySchema,
  _computedProject: ComputedAssemblySchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const stitchLines: StitchLineSchema[] = []
  let hasChanged = false

  for (const stitchLine of assembly.stitchLines) {
    const hasTarget =
      stitchLine.targetType === 'hole'
        ? isDefined(accessor.optional.hole.byId(stitchLine.targetId))
        : isDefined(accessor.optional.component.byId(stitchLine.targetId))

    // The target of the stitchline has been removed
    if (!hasTarget) {
      hasChanged = true
      continue
    }

    // All good.
    stitchLines.push(stitchLine)
  }

  if (!hasChanged) {
    return assembly
  }

  return {
    ...assembly,
    stitchLines,
  }
}
