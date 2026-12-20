import type { RootPanelFaceSideSchema } from '../schemas/components'
import type { ReadonlyModelObjectFactorySchema } from '../schemas/factory'
import type { ProjectSchema } from '../schemas/project'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from './accessors'
import { getProjectIds } from './idCollectorUtils'
import { isDefined } from './isDefined'
import { narrowers } from './narrowers'
import { IdGenerator } from './random/IdGenerator'

export type CreateAssemblyParams = {
  project: ProjectSchema
  modelFactory: ReadonlyModelObjectFactorySchema
  faceNames: Record<RootPanelFaceSideSchema, string>
}

export const createAssembly = ({ project, modelFactory, faceNames }: CreateAssemblyParams): AssemblySchema => {
  const forbiddenIds = getProjectIds(project)
  const forbiddenNames = new Set(
    project.subProjects
      .filter(narrowers.is.assembly)
      .map((assembly) => accessors.assembly(assembly).optional.component.rootPanel())
      .filter(isDefined)
      .map((root) => root.name),
  )
  const frontFace = modelFactory.createRootPanelFace({ forbiddenIds, name: faceNames.front })
  forbiddenIds.add(frontFace.id)
  const backFace = modelFactory.createRootPanelFace({ forbiddenIds, name: faceNames.back })
  forbiddenIds.add(backFace.id)
  const root = modelFactory.createRootPanel({
    frontFaceId: frontFace.id,
    backFaceId: backFace.id,
    stitchingSettings: project.stitchingSettings,
    forbiddenIds,
    forbiddenNames,
  })
  const defaultPocketOpening = modelFactory.createStraightPocketOpening({ forbiddenIds })
  return {
    type: 'assembly',
    id: new IdGenerator().get('assembly', forbiddenIds),
    root: root.id,
    defaultPocketOpening: defaultPocketOpening.id,
    pocketOpenings: { [defaultPocketOpening.id]: defaultPocketOpening },
    components: { [root.id]: root, [frontFace.id]: frontFace, [backFace.id]: backFace },
    pocketItems: {},
    bindings: {},
    holes: [],
    stitchLines: [],
  }
}
