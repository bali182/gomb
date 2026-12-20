import { AssemblyAccessorSchema } from '../../schemas/accessors'
import { BindingSchema } from '../../schemas/bindings'
import {
  ComponentSchema,
  FrontPocketSchema,
  GuideSchema,
  PanelSchema,
  PocketClusterSchema,
  PocketSchema,
  RootPanelFaceSchema,
  RootPanelSchema,
  TPocketSchema,
} from '../../schemas/components'
import { HoleSchema } from '../../schemas/hole'
import { PocketItemSchema } from '../../schemas/pocketItem'
import {
  OpticalIllusionPocketOpeningSchema,
  PocketOpeningSchema,
  RecessedPocketOpeningSchema,
  SlantedPocketOpeningSchema,
  StraightPocketOpeningSchema,
} from '../../schemas/pocketOpening'
import {
  AssemblyItemSelectionIdSchema,
  BindingSelectionIdSchema,
  ComponentBoundsStitchLineSelectionIdSchema,
  ComponentSelectionIdSchema,
  EqualBindingSelectionIdSchema,
  FrontPocketSelectionIdSchema,
  GuideSelectionIdSchema,
  HoleSelectionIdSchema,
  OpticalIllusionPocketOpeningSelectionIdSchema,
  PanelSelectionIdSchema,
  PocketClusterSelectionIdSchema,
  PocketItemReferenceSelectionIdSchema,
  PocketItemSelectionIdSchema,
  PocketOpeningSelectionIdSchema,
  RecessedPocketOpeningSelectionIdSchema,
  RootPanelFaceSelectionIdSchema,
  RootPanelSelectionIdSchema,
  SelectionIdSchema,
  SlantedPocketOpeningSelectionIdSchema,
  StitchLineSelectionIdSchema,
  StraightPocketOpeningSelectionIdSchema,
  TPocketSelectionIdSchema,
  TPocketStitchLineSelectionIdSchema,
} from '../../schemas/selectionId'
import { ComponentBoundsStitchLineSchema, StitchLineSchema, TPocketStitchLineSchema } from '../../schemas/stitching'
import { AssemblyItemSchema } from '../../schemas/subProject'
import { isDefined } from '../isDefined'
import { narrowers } from '../narrowers'

export const selection = {
  create: {
    rootPanel: (id: string): RootPanelSelectionIdSchema => `root-panel:${encode(id)}`,
    rootPanelFace: (id: string): RootPanelFaceSelectionIdSchema => `root-panel-face:${encode(id)}`,
    panel: (id: string): PanelSelectionIdSchema => `panel:${encode(id)}`,
    pocketCluster: (id: string): PocketClusterSelectionIdSchema => `pocket-cluster:${encode(id)}`,
    frontPocket: (id: string): FrontPocketSelectionIdSchema => `front-pocket:${encode(id)}`,
    tPocket: (id: string): TPocketSelectionIdSchema => `t-pocket:${encode(id)}`,
    guide: (id: string): GuideSelectionIdSchema => `guide:${encode(id)}`,
    componentBoundsStitchLine: (id: string): ComponentBoundsStitchLineSelectionIdSchema =>
      `component-bounds-stitch-line:${encode(id)}`,
    tPocketStitchLine: (id: string): TPocketStitchLineSelectionIdSchema => `t-pocket-stitch-line:${encode(id)}`,
    hole: (id: string): HoleSelectionIdSchema => `hole:${encode(id)}`,
    equalBinding: (id: string): EqualBindingSelectionIdSchema => `equal-binding:${encode(id)}`,
    straightPocketOpening: (id: string): StraightPocketOpeningSelectionIdSchema => `straight:${encode(id)}`,
    recessedPocketOpening: (id: string): RecessedPocketOpeningSelectionIdSchema => `recessed:${encode(id)}`,
    slantedPocketOpening: (id: string): SlantedPocketOpeningSelectionIdSchema => `slanted:${encode(id)}`,
    opticalIllusionPocketOpening: (id: string): OpticalIllusionPocketOpeningSelectionIdSchema =>
      `optical-illusion:${encode(id)}`,
    pocketItem: (id: string): PocketItemSelectionIdSchema => `pocket-item:${encode(id)}`,
    pocketItemReference: (pocketId: string, itemId: string): PocketItemReferenceSelectionIdSchema =>
      `pocket-item-reference:${encode(pocketId)}:${encode(itemId)}`,

    binding: (binding: BindingSchema): BindingSelectionIdSchema => `${binding.type}:${encode(binding.id)}`,
    component: (component: ComponentSchema): ComponentSelectionIdSchema => `${component.type}:${encode(component.id)}`,
    stitchLine: (stitchLine: StitchLineSchema): StitchLineSelectionIdSchema =>
      `${stitchLine.type}:${encode(stitchLine.id)}`,
    pocketOpening: (pocketOpening: PocketOpeningSchema): PocketOpeningSelectionIdSchema =>
      `${pocketOpening.type}:${encode(pocketOpening.id)}`,
    assemblyItem: (item: AssemblyItemSchema): SelectionIdSchema => `${item.type}:${encode(item.id)}`,
  },

  is: {
    rootPanel: (id: string): id is RootPanelSelectionIdSchema => id.startsWith('root-panel:'),
    rootPanelFace: (id: string): id is RootPanelFaceSelectionIdSchema => id.startsWith('root-panel-face:'),
    panel: (id: string): id is PanelSelectionIdSchema => id.startsWith('panel:'),
    pocketCluster: (id: string): id is PocketClusterSelectionIdSchema => id.startsWith('pocket-cluster:'),
    frontPocket: (id: string): id is FrontPocketSelectionIdSchema => id.startsWith('front-pocket:'),
    tPocket: (id: string): id is TPocketSelectionIdSchema => id.startsWith('t-pocket:'),
    guide: (id: string): id is GuideSelectionIdSchema => id.startsWith('guide:'),
    componentBoundsStitchLine: (id: string): id is ComponentBoundsStitchLineSelectionIdSchema =>
      id.startsWith('component-bounds-stitch-line:'),
    tPocketStitchLine: (id: string): id is TPocketStitchLineSelectionIdSchema => id.startsWith('t-pocket-stitch-line:'),
    hole: (id: string): id is HoleSelectionIdSchema => id.startsWith('hole:'),
    binding: (id: string): id is EqualBindingSelectionIdSchema => id.startsWith('equal-binding:'),
    straightPocketOpening: (id: string): id is StraightPocketOpeningSelectionIdSchema => id.startsWith('straight:'),
    recessedPocketOpening: (id: string): id is RecessedPocketOpeningSelectionIdSchema => id.startsWith('recessed:'),
    slantedPocketOpening: (id: string): id is SlantedPocketOpeningSelectionIdSchema => id.startsWith('slanted:'),
    opticalIllusionPocketOpening: (id: string): id is OpticalIllusionPocketOpeningSelectionIdSchema =>
      id.startsWith('optical-illusion:'),
    pocketItem: (id: string): id is PocketItemSelectionIdSchema => id.startsWith('pocket-item:'),
    pocketItemReference: (id: string): id is PocketItemReferenceSelectionIdSchema => {
      const prefix = 'pocket-item-reference:'
      return id.startsWith(prefix) && id.indexOf(':', prefix.length) >= 0
    },

    component: (id: string): id is ComponentSelectionIdSchema =>
      selection.is.rootPanel(id) ||
      selection.is.rootPanelFace(id) ||
      selection.is.panel(id) ||
      selection.is.pocketCluster(id) ||
      selection.is.frontPocket(id) ||
      selection.is.tPocket(id) ||
      selection.is.guide(id),

    stitchLine: (id: string): id is StitchLineSelectionIdSchema =>
      selection.is.componentBoundsStitchLine(id) || selection.is.tPocketStitchLine(id),

    pocketOpening: (id: string): id is PocketOpeningSelectionIdSchema =>
      selection.is.straightPocketOpening(id) ||
      selection.is.recessedPocketOpening(id) ||
      selection.is.slantedPocketOpening(id) ||
      selection.is.opticalIllusionPocketOpening(id),
  },

  matches: {
    rootPanel: (s: SelectionIdSchema, id: string): boolean => s === selection.create.rootPanel(id),
    rootPanelFace: (s: SelectionIdSchema, id: string): boolean => s === selection.create.rootPanelFace(id),
    panel: (s: SelectionIdSchema, id: string): boolean => s === selection.create.panel(id),
    pocketCluster: (s: SelectionIdSchema, id: string): boolean => s === selection.create.pocketCluster(id),
    frontPocket: (s: SelectionIdSchema, id: string): boolean => s === selection.create.frontPocket(id),
    tPocket: (s: SelectionIdSchema, id: string): boolean => s === selection.create.tPocket(id),
    guide: (s: SelectionIdSchema, id: string): boolean => s === selection.create.guide(id),
    componentBoundsStitchLine: (s: SelectionIdSchema, id: string): boolean =>
      s === selection.create.componentBoundsStitchLine(id),
    tPocketStitchLine: (s: SelectionIdSchema, id: string): boolean => s === selection.create.tPocketStitchLine(id),
    hole: (s: SelectionIdSchema, id: string): boolean => s === selection.create.hole(id),
    equalBinding: (s: SelectionIdSchema, id: string): boolean => s === selection.create.equalBinding(id),
    straightPocketOpening: (s: SelectionIdSchema, id: string): boolean =>
      s === selection.create.straightPocketOpening(id),
    recessedPocketOpening: (s: SelectionIdSchema, id: string): boolean =>
      s === selection.create.recessedPocketOpening(id),
    slantedPocketOpening: (s: SelectionIdSchema, id: string): boolean =>
      s === selection.create.slantedPocketOpening(id),
    opticalIllusionPocketOpening: (s: SelectionIdSchema, id: string): boolean =>
      s === selection.create.opticalIllusionPocketOpening(id),
    pocketItem: (s: SelectionIdSchema, id: string): boolean => s === selection.create.pocketItem(id),

    binding: (s: SelectionIdSchema, binding: BindingSchema): boolean => s === selection.create.binding(binding),
    component: (s: SelectionIdSchema, component: ComponentSchema): boolean =>
      s === selection.create.component(component),
    stitchLine: (s: SelectionIdSchema, stitchLine: StitchLineSchema): boolean =>
      s === selection.create.stitchLine(stitchLine),
    pocketOpening: (s: SelectionIdSchema, opening: PocketOpeningSchema): boolean =>
      s === selection.create.pocketOpening(opening),
    assemblyItem: (s: SelectionIdSchema, item: AssemblyItemSchema): boolean =>
      s === selection.create.assemblyItem(item),
    pocketItemReference: (s: SelectionIdSchema, pocket: PocketSchema, item: PocketItemSchema): boolean =>
      s === selection.create.pocketItemReference(pocket.id, item.id),
  },

  resolve: {
    assemblyItem(accessor: AssemblyAccessorSchema, s: AssemblyItemSelectionIdSchema): AssemblyItemSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      if (!isDefined(parsed)) {
        return undefined
      }

      const { type, id } = parsed
      switch (type) {
        case 'root-panel':
          return accessor.optional.component.rootPanel(id)
        case 'root-panel-face':
          return accessor.optional.component.rootPanelFace(id)
        case 'panel':
          return accessor.optional.component.panel(id)
        case 'pocket-cluster':
          return accessor.optional.component.pocketCluster(id)
        case 'front-pocket':
          return accessor.optional.component.frontPocket(id)
        case 't-pocket':
          return accessor.optional.component.tPocket(id)
        case 'guide':
          return accessor.optional.component.guide(id)
        case 'component-bounds-stitch-line':
          return accessor.optional.stitchLine.bounds(id)
        case 't-pocket-stitch-line':
          return accessor.optional.stitchLine.tPocket(id)
        case 'hole':
          return accessor.optional.hole.byId(id)
        case 'equal-binding':
          return accessor.optional.binding.byId(id)
        case 'straight':
        case 'recessed':
        case 'slanted':
        case 'optical-illusion': {
          const opening = accessor.optional.pocketOpening.byId(id)
          return opening?.type === type ? opening : undefined
        }
        case 'pocket-item':
          return accessor.optional.pocketItem.byId(id)
      }
    },

    component(accessor: AssemblyAccessorSchema, s: ComponentSelectionIdSchema): ComponentSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      if (!isDefined(parsed)) {
        return undefined
      }

      const model = accessor.optional.component.byId(parsed.id)
      return model?.type === parsed.type ? model : undefined
    },

    stitchLine(accessor: AssemblyAccessorSchema, s: StitchLineSelectionIdSchema): StitchLineSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      if (!isDefined(parsed)) {
        return undefined
      }

      const model = accessor.optional.stitchLine.byId(parsed.id)
      return model?.type === parsed.type ? model : undefined
    },

    pocketOpening(
      accessor: AssemblyAccessorSchema,
      s: PocketOpeningSelectionIdSchema,
    ): PocketOpeningSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      if (!isDefined(parsed)) {
        return undefined
      }

      const model = accessor.optional.pocketOpening.byId(parsed.id)
      return model?.type === parsed.type ? model : undefined
    },

    rootPanel(accessor: AssemblyAccessorSchema, s: RootPanelSelectionIdSchema): RootPanelSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.rootPanel(parsed.id) : undefined
    },

    rootPanelFace(
      accessor: AssemblyAccessorSchema,
      s: RootPanelFaceSelectionIdSchema,
    ): RootPanelFaceSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.rootPanelFace(parsed.id) : undefined
    },

    panel(accessor: AssemblyAccessorSchema, s: PanelSelectionIdSchema): PanelSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.panel(parsed.id) : undefined
    },

    pocketCluster(
      accessor: AssemblyAccessorSchema,
      s: PocketClusterSelectionIdSchema,
    ): PocketClusterSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.pocketCluster(parsed.id) : undefined
    },

    frontPocket(accessor: AssemblyAccessorSchema, s: FrontPocketSelectionIdSchema): FrontPocketSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.frontPocket(parsed.id) : undefined
    },

    tPocket(accessor: AssemblyAccessorSchema, s: TPocketSelectionIdSchema): TPocketSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.tPocket(parsed.id) : undefined
    },

    guide(accessor: AssemblyAccessorSchema, s: GuideSelectionIdSchema): GuideSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.component.guide(parsed.id) : undefined
    },

    componentBoundsStitchLine(
      accessor: AssemblyAccessorSchema,
      s: ComponentBoundsStitchLineSelectionIdSchema,
    ): ComponentBoundsStitchLineSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.stitchLine.bounds(parsed.id) : undefined
    },

    tPocketStitchLine(
      accessor: AssemblyAccessorSchema,
      s: TPocketStitchLineSelectionIdSchema,
    ): TPocketStitchLineSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.stitchLine.tPocket(parsed.id) : undefined
    },

    hole(accessor: AssemblyAccessorSchema, s: HoleSelectionIdSchema): HoleSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.hole.byId(parsed.id) : undefined
    },

    binding(accessor: AssemblyAccessorSchema, s: BindingSelectionIdSchema): BindingSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.binding.byId(parsed.id) : undefined
    },

    pocketItem(accessor: AssemblyAccessorSchema, s: PocketItemSelectionIdSchema): PocketItemSchema | undefined {
      const parsed = parseAssemblyItemSelectionId(s)
      return isDefined(parsed) ? accessor.optional.pocketItem.byId(parsed.id) : undefined
    },

    straightPocketOpening(
      accessor: AssemblyAccessorSchema,
      s: StraightPocketOpeningSelectionIdSchema,
    ): StraightPocketOpeningSchema | undefined {
      const opening = selection.resolve.pocketOpening(accessor, s)
      return isDefined(opening) && narrowers.is.straightPocketOpening(opening) ? opening : undefined
    },

    recessedPocketOpening(
      accessor: AssemblyAccessorSchema,
      s: RecessedPocketOpeningSelectionIdSchema,
    ): RecessedPocketOpeningSchema | undefined {
      const opening = selection.resolve.pocketOpening(accessor, s)
      return isDefined(opening) && narrowers.is.recessedPocketOpening(opening) ? opening : undefined
    },

    slantedPocketOpening(
      accessor: AssemblyAccessorSchema,
      s: SlantedPocketOpeningSelectionIdSchema,
    ): SlantedPocketOpeningSchema | undefined {
      const opening = selection.resolve.pocketOpening(accessor, s)
      return isDefined(opening) && narrowers.is.slantedPocketOpening(opening) ? opening : undefined
    },

    opticalIllusionPocketOpening(
      accessor: AssemblyAccessorSchema,
      s: OpticalIllusionPocketOpeningSelectionIdSchema,
    ): OpticalIllusionPocketOpeningSchema | undefined {
      const opening = selection.resolve.pocketOpening(accessor, s)
      return isDefined(opening) && narrowers.is.opticalIllusionPocketOpening(opening) ? opening : undefined
    },

    pocketItemReference(
      accessor: AssemblyAccessorSchema,
      s: PocketItemReferenceSelectionIdSchema,
    ): [PocketSchema, PocketItemSchema] | undefined {
      if (!selection.is.pocketItemReference(s)) {
        return undefined
      }

      const parts = s.split(':')
      if (parts.length !== 3) {
        return undefined
      }

      const [, encodedPocketId, encodedItemId] = parts
      const pocketId = decode(encodedPocketId)
      const itemId = decode(encodedItemId)
      if (!isDefined(pocketId) || !isDefined(itemId)) {
        return undefined
      }

      const pocket = accessor.optional.component.pocket(pocketId)

      if (!isDefined(pocket) || !pocket.itemIds.includes(itemId)) {
        return undefined
      }

      const item = accessor.optional.pocketItem.byId(itemId)
      return isDefined(item) ? [pocket, item] : undefined
    },
  },
}

const encode = (id: string): string => encodeURIComponent(id)

const decode = (id: string): string | undefined => {
  try {
    return decodeURIComponent(id)
  } catch {
    return undefined
  }
}

type AssemblyItemSelectionType<S extends AssemblyItemSelectionIdSchema> =
  S extends `${infer Type extends AssemblyItemSchema['type']}:${string}` ? Type : never

type ParsedAssemblyItemSelectionId<S extends AssemblyItemSelectionIdSchema> = {
  type: AssemblyItemSelectionType<S>
  id: string
}

const parseAssemblyItemSelectionId = <S extends AssemblyItemSelectionIdSchema>(
  s: S,
): ParsedAssemblyItemSelectionId<S> | undefined => {
  const parts = s.split(':')
  if (parts.length !== 2) {
    return undefined
  }

  const [type, encodedId] = parts
  const id = decode(encodedId)
  if (!isDefined(id)) {
    return undefined
  }

  return { type: type as AssemblyItemSelectionType<S>, id }
}
