import { defaultStitchingSettings } from './defaultStates'
import type { BindingSchema } from './schemas/bindings'
import { HasComponentReferenceSchema, HasComponentTargetSchema, HasIdSchema, HasTargetSchema } from './schemas/common'
import type { GuideSchema } from './schemas/components'
import {
  ComponentSchema,
  FrontPocketSchema,
  PanelSchema,
  PocketClusterSchema,
  RootPanelFaceSchema,
  RootPanelSchema,
  TPocketSchema,
} from './schemas/components'
import { HoleSchema } from './schemas/hole'
import type { PocketItemSchema } from './schemas/pocketItem'
import type { PocketOpeningSchema } from './schemas/pocketOpening'
import { ProjectSchema } from './schemas/project'
import {
  ComponentBoundsStitchLineSchema,
  StitchLineCommonConfigSchema,
  StitchLineSchema,
  TPocketStitchLineSchema,
} from './schemas/stitching'
import { AssemblySchema, SubProjectSchema } from './schemas/subProject'
import { EN } from './translations/en'
import { accessors } from './utils/accessors'
import { createAssembly } from './utils/createAssembly'
import { createProject } from './utils/createProject'
import { NameGenerator } from './utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from './utils/factory/ReadonlyModelObjectFactory'
import { isDefined } from './utils/isDefined'
import { narrowers } from './utils/narrowers'
import { IdGenerator } from './utils/random/IdGenerator'

type HasStitchingSettings = {
  stitchingSettings?: StitchLineCommonConfigSchema
}

type CreateTestProjectConfig = HasIdSchema &
  HasStitchingSettings & {
    subProjects: SubProjectSchema[]
  }

type CreateAssemblyConfig = HasIdSchema &
  HasStitchingSettings & {
    frontFace?: RootPanelFaceSchema
    backFace?: RootPanelFaceSchema
    root: RootPanelSchema
    components?: ComponentSchema[]
    stitchLines?: StitchLineSchema[]
    holes?: HoleSchema[]
    pocketItems?: PocketItemSchema[]
    pocketOpenings?: PocketOpeningSchema[]
    bindings?: Record<string, BindingSchema>
  }

type CreateRootPanelConfig = Partial<RootPanelSchema> & HasIdSchema & HasStitchingSettings
type CreatePanelConfig = Partial<PanelSchema> & HasIdSchema & HasStitchingSettings
type CreatePocketClusterConfig = Partial<PocketClusterSchema> & HasIdSchema & HasStitchingSettings

type CreateHoleConfig = Partial<HoleSchema> & HasIdSchema & HasComponentReferenceSchema

type CreateComponentBoundsStitchLineConfig = Partial<ComponentBoundsStitchLineSchema> & HasIdSchema & HasTargetSchema
type CreateTPocketStitchLineConfig = Partial<TPocketStitchLineSchema> & HasIdSchema & HasComponentTargetSchema

const idGenerator = new IdGenerator()
const modelFactory = new ReadonlyModelObjectFactory(idGenerator, new NameGenerator(EN.defaultNames))

export const d = {
  project: ({ id, subProjects, stitchingSettings }: CreateTestProjectConfig): ProjectSchema => {
    const project = createProject(id)
    project.id = id
    project.subProjects = subProjects
    if (isDefined(stitchingSettings)) {
      project.stitchingSettings = stitchingSettings
    }
    return project
  },

  assembly: ({
    id,
    root,
    frontFace = {
      ...modelFactory.createRootPanelFace({ name: EN.project.editors.enums.components.rootPanelFaceName.front }),
      id: root.frontFaceId,
    },
    backFace = {
      ...modelFactory.createRootPanelFace({ name: EN.project.editors.enums.components.rootPanelFaceName.back }),
      id: root.backFaceId,
    },
    components = [],
    stitchLines = [],
    holes = [],
    pocketItems = [],
    pocketOpenings = [],
    bindings = {},
    stitchingSettings = defaultStitchingSettings,
  }: CreateAssemblyConfig): AssemblySchema => {
    const assembly = createAssembly({
      project: { ...createProject(id), stitchingSettings },
      modelFactory,
      faceNames: EN.project.editors.enums.components.rootPanelFaceName,
    })
    assembly.id = id
    assembly.root = root.id
    assembly.components = {
      [root.id]: root,
      [frontFace.id]: frontFace,
      [backFace.id]: backFace,
    }
    for (const component of components) {
      assembly.components[component.id] = component
    }
    assembly.stitchLines = stitchLines
    assembly.pocketOpenings = {
      ...assembly.pocketOpenings,
      ...Object.fromEntries(pocketOpenings.map((opening) => [opening.id, opening])),
    }
    assembly.pocketItems = Object.fromEntries(pocketItems.map((item) => [item.id, item]))
    assembly.bindings = bindings
    assembly.holes = holes
    const accessor = accessors.assembly(assembly)
    for (const component of components) {
      if (narrowers.is.pocket(component) && !isDefined(accessor.optional.pocketOpening.byId(component.openingId))) {
        assembly.pocketOpenings[component.openingId] = {
          ...modelFactory.createStraightPocketOpening({}),
          id: component.openingId,
          name: component.openingId,
        }
      }
    }
    return assembly
  },

  rootPanel: ({
    id,
    stitchingSettings = defaultStitchingSettings,
    ...rest
  }: CreateRootPanelConfig): RootPanelSchema => {
    return {
      ...modelFactory.createRootPanel({ stitchingSettings, frontFaceId: `${id}-front`, backFaceId: `${id}-back` }),
      id,
      name: id,
      ...rest,
    }
  },

  rootPanelFace: ({ id, ...rest }: Partial<RootPanelFaceSchema> & HasIdSchema): RootPanelFaceSchema => ({
    ...modelFactory.createRootPanelFace({ name: id }),
    id,
    ...rest,
  }),

  panel: ({ id, stitchingSettings: _stitchingSettings, ...rest }: CreatePanelConfig): PanelSchema => {
    return {
      ...modelFactory.createPanel({}),
      id,
      name: id,
      ...rest,
    }
  },

  pocketCluster: ({
    id,
    stitchingSettings = defaultStitchingSettings,
    ...rest
  }: CreatePocketClusterConfig): PocketClusterSchema => {
    return {
      ...modelFactory.createPocketCluster({ stitchingSettings }),
      id,
      name: id,
      ...rest,
    }
  },

  frontPocket: ({
    id,
    stitchingSettings: _stitchingSettings,
    openingId = idGenerator.get('straight-pocket-opening'),
    ...rest
  }: Partial<FrontPocketSchema> & HasIdSchema & HasStitchingSettings): FrontPocketSchema => ({
    ...modelFactory.createFrontPocket({ openingId }),
    id,
    name: id,
    ...rest,
  }),
  tPocket: ({
    id,
    stitchingSettings: _stitchingSettings,
    openingId = idGenerator.get('straight-pocket-opening'),
    ...rest
  }: Partial<TPocketSchema> & HasIdSchema & HasStitchingSettings): TPocketSchema => ({
    ...modelFactory.createTPocket({ openingId }),
    id,
    name: id,
    ...rest,
  }),

  guide: ({ id, ...rest }: Partial<GuideSchema> & HasIdSchema): GuideSchema => ({
    ...modelFactory.createGuide({}),
    id,
    name: id,
    ...rest,
  }),

  hole: ({ id, componentId, ...rest }: CreateHoleConfig): HoleSchema => {
    return { ...modelFactory.createHole({ componentId }), id, name: id, ...rest }
  },

  componentBoundsStitchLine: ({
    id,
    targetId,
    targetType,
    ...rest
  }: CreateComponentBoundsStitchLineConfig): ComponentBoundsStitchLineSchema => {
    const stitchLine = modelFactory.createComponentBoundsStitchLine({ targetId, targetType })
    return { ...stitchLine, id, name: id, ...rest }
  },

  tPocketStitchLine: ({
    id,
    targetId,
    targetType,
    ...rest
  }: CreateTPocketStitchLineConfig): TPocketStitchLineSchema => {
    const stitchLine = modelFactory.createTPocketStitchLine({ targetId, targetType })
    return { ...stitchLine, id, name: id, ...rest }
  },
}
