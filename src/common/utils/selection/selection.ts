import { AssemblyAccessorSchema } from '../../schemas/accessors'
import { BindingSchema } from '../../schemas/bindings'
import { ComponentSchema, PocketSchema } from '../../schemas/components'
import { PocketItemSchema } from '../../schemas/pocketItem'
import { PocketOpeningSchema } from '../../schemas/pocketOpening'
import {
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
import { StitchLineSchema } from '../../schemas/stitching'
import { AssemblyItemSchema } from '../../schemas/subProject'
import { isDefined } from '../isDefined'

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
    assemblyItem: (s: SelectionIdSchema, item: AssemblyItemSchema): boolean =>
      s === selection.create.assemblyItem(item),
    pocketItemReference: (s: SelectionIdSchema, pocket: PocketSchema, item: PocketItemSchema): boolean =>
      s === selection.create.pocketItemReference(pocket.id, item.id),
  },

  resolve: {
    assemblyItem(accessor: AssemblyAccessorSchema, s: SelectionIdSchema): AssemblyItemSchema | undefined {
      const parts = s.split(':')
      if (parts.length !== 2) {
        return undefined
      }

      const [type, encodedId] = parts
      const id = decode(encodedId)
      if (!isDefined(id)) {
        return undefined
      }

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

    pocketItemReference(
      accessor: AssemblyAccessorSchema,
      s: SelectionIdSchema,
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
