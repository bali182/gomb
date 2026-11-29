import { canAddStitchLine } from '../operations/assembly/utils/componentRules'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'

export const deleteUnsupportedStitchLines = (
  assembly: AssemblySchema,
  _computed: ComputedAssemblySchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const stitchLines = assembly.stitchLines.filter((line) => {
    if (line.targetType === 'hole') {
      return narrowers.is.componentBoundsStitchLine(line)
    }
    const component = accessor.optional.component.byId(line.targetId)
    return !isDefined(component) || canAddStitchLine(component, assembly, line.type)
  })
  return stitchLines.length === assembly.stitchLines.length ? assembly : { ...assembly, stitchLines }
}
