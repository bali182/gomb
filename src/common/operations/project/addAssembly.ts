import type { RootPanelFaceSideSchema } from '../../schemas/components'
import type { ReadonlyModelObjectFactorySchema } from '../../schemas/factory'
import type { ProjectSchema } from '../../schemas/project'
import type { AssemblySchema } from '../../schemas/subProject'
import { createAssembly } from '../../utils/createAssembly'

type AddAssemblyParams = {
  modelFactory: ReadonlyModelObjectFactorySchema
  faceNames: Record<RootPanelFaceSideSchema, string>
}

type AddAssemblyResult = {
  project: ProjectSchema
  assembly: AssemblySchema
}

export const addAssembly = (
  project: ProjectSchema,
  { modelFactory, faceNames }: AddAssemblyParams,
): AddAssemblyResult => {
  const assembly = createAssembly({ project, modelFactory, faceNames })

  return {
    project: {
      ...project,
      subProjects: [...project.subProjects, assembly],
    },
    assembly,
  }
}
