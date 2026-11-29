import {
  isStitchLineExitComponentAllowed,
  normalizeStitchLineEntryAndExit,
} from '../logic/stitching/stitchLineComponentValidation'
import type { StitchLineSchema } from '../schemas/stitching'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'

export const normalizeStitchLineComponents = (
  assembly: AssemblySchema,
  _computedAssembly: ComputedAssemblySchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  let changed = false
  const stitchLines = assembly.stitchLines.map((stitchLine): StitchLineSchema => {
    if (narrowers.is.tPocketStitchLine(stitchLine)) {
      if (
        !isDefined(stitchLine.exitComponentId) ||
        isStitchLineExitComponentAllowed(stitchLine.id, undefined, stitchLine.exitComponentId, accessor)
      ) {
        return stitchLine
      }
      changed = true
      return { ...stitchLine, exitComponentId: undefined }
    }
    const validation = normalizeStitchLineEntryAndExit(stitchLine.id, accessor)
    if (!isDefined(validation) || (validation.entryComponentValid && validation.exitComponentValid)) {
      return stitchLine
    }
    changed = true
    return {
      ...stitchLine,
      entryComponentId: validation.entryComponentValid ? stitchLine.entryComponentId : undefined,
      exitComponentId: validation.exitComponentValid ? stitchLine.exitComponentId : undefined,
    }
  })
  return changed ? { ...assembly, stitchLines } : assembly
}
