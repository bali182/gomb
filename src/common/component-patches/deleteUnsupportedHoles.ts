import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
export const deleteUnsupportedHoles = (assembly: AssemblySchema, _computed: ComputedAssemblySchema): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const holes = assembly.holes.filter((hole) => {
    return (
      !isDefined(accessor.optional.component.pocketCluster(hole.componentId)) &&
      !isDefined(accessor.optional.component.guide(hole.componentId))
    )
  })
  return holes.length === assembly.holes.length ? assembly : { ...assembly, holes }
}
