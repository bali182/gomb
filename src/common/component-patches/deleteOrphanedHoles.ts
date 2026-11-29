import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'

export const deleteOrphanedHoles = (
  assembly: AssemblySchema,
  _computedProject: ComputedAssemblySchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const holes = assembly.holes.filter((hole) => isDefined(accessor.optional.component.byId(hole.componentId)))

  if (holes.length === assembly.holes.length) {
    return assembly
  }

  return {
    ...assembly,
    holes,
  }
}
