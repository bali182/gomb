import type { StitchLineCommonConfigSchema } from '../schemas/stitching'
import type { ComputedSubProjectSchema, SubProjectSchema } from '../schemas/subProject'
import { getComputedAssembly } from './getComputedAssembly'

export const getComputedSubProject = (
  subProject: SubProjectSchema,
  stitchingSettings: StitchLineCommonConfigSchema,
): ComputedSubProjectSchema => {
  switch (subProject.type) {
    case 'assembly':
      return getComputedAssembly(subProject, stitchingSettings)
    // case 'pattern':
    //. return { id: subProject.id, type: 'computed-pattern' }
  }
}
