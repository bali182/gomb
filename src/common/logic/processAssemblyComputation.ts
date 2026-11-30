import { getPatchedAssembly } from '../component-patches/getPatchedAssembly'
import type { AssemblyComputationResultSchema } from '../schemas/editorComputation'
import type { StitchLineCommonConfigSchema } from '../schemas/stitching'
import type { AssemblySchema } from '../schemas/subProject'
import { getAssemblyDiff } from '../utils/getAssemblyDiff'
import { applyResolution } from './bindings/applyResolution'
import { getComputedAssembly } from './getComputedAssembly'

export const processAssemblyComputation = (
  assembly: AssemblySchema,
  stitchingSettings: StitchLineCommonConfigSchema,
  previousAssembly?: AssemblySchema,
): AssemblyComputationResultSchema => {
  const inputDiff = getAssemblyDiff(previousAssembly, assembly)
  const bound = applyResolution({ input: assembly, target: assembly, inputDiff })
  const computed = getComputedAssembly(bound, stitchingSettings)
  const patched = getPatchedAssembly(bound, computed)
  const patchDiff = getAssemblyDiff(bound, patched)
  const resolved = applyResolution({ input: bound, target: patched, inputDiff, patchDiff })
  return {
    assembly: resolved,
    computedAssembly: resolved === bound ? computed : getComputedAssembly(resolved, stitchingSettings),
  }
}
