import type { SubProjectComputationResultSchema } from '../schemas/editorComputation'
import type { StitchLineCommonConfigSchema } from '../schemas/stitching'
import type { SubProjectSchema } from '../schemas/subProject'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { processAssemblyComputation } from './processAssemblyComputation'

export const processSubProjectComputation = (
  subProject: SubProjectSchema,
  stitchingSettings: StitchLineCommonConfigSchema,
  previousSubProject?: SubProjectSchema,
): SubProjectComputationResultSchema => {
  if (
    narrowers.is.assembly(subProject) &&
    (!isDefined(previousSubProject) || narrowers.is.assembly(previousSubProject))
  ) {
    const result = processAssemblyComputation(subProject, stitchingSettings, previousSubProject)
    return { subProject: result.assembly, computedSubProject: result.computedAssembly }
  }
  //   if (
  //     narrowers.is.pattern(subProject) &&
  //     (!isDefined(previousSubProject) || narrowers.is.pattern(previousSubProject))
  //   ) {
  //     return { subProject, computedSubProject: { id: subProject.id, type: 'computed-pattern' } }
  //   }

  throw new Error(`Subproject ${subProject.id} changed type!`)
}
