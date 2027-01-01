import BigNumber from 'bignumber.js'

import { ORIGIN, ZERO } from './constants/layout'
import { defaultAnchoredPlacement, defaultHorizontalPlacement, defaultVerticalPlacement } from './defaultStates'
import type {
  BindingFieldSchema,
  BindingSchema,
  ComponentBoundsStitchLineBindingFieldSchema,
  FrontPocketBindingFieldSchema,
  HasModelIdSchema,
  HoleBindingFieldSchema,
  OpticalIllusionPocketOpeningBindingFieldSchema,
  PanelBindingFieldSchema,
  PocketClusterStitchLineBindingFieldSchema,
  PocketItemBindingFieldSchema,
  RecessedPocketOpeningBindingFieldSchema,
  SlantedPocketOpeningBindingFieldSchema,
  TPocketBindingFieldSchema,
  TPocketStitchLineBindingFieldSchema,
} from './schemas/bindings'
import type {
  ComponentBoundsStitchLineTargetSchema,
  ComponentFaceReferenceSchema,
  ComponentReferenceSchema,
  HasIdSchema,
  HasRootSchema,
} from './schemas/common'
import type { ComponentSchema, FrontPocketSchema, PanelSchema, TPocketSchema } from './schemas/components'
import type { ComponentFaceSchema } from './schemas/face'
import type {
  CornerRadiusSchema,
  NumberCornerRadiusSchema,
  NumberRectSchema,
  PointSchema,
  RectSchema,
} from './schemas/geometry'
import type { HoleSchema } from './schemas/hole'
import type {
  AnchoredLayoutSchema,
  HorizontalLayoutSchema,
  PocketClusterLayoutSchema,
  VerticalLayoutSchema,
} from './schemas/layouts'
import type { ArcPathSegmentSchema, LinePathSegmentSchema } from './schemas/pathSegments'
import type {
  CombinedPathsSchema,
  CutoutPathSchema,
  OpenPathSchema,
  PathSchema,
  SolidPathSchema,
} from './schemas/paths'
import type { AnchoredPlacementSchema, HorizontalPlacementSchema, VerticalPlacementSchema } from './schemas/placements'
import type { PocketItemSchema } from './schemas/pocketItem'
import type {
  OpticalIllusionPocketOpeningSchema,
  PocketOpeningSchema,
  RecessedPocketOpeningSchema,
  SlantedPocketOpeningSchema,
  StraightPocketOpeningSchema,
} from './schemas/pocketOpenings'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  StitchLineSchema,
  TPocketStitchLineSchema,
} from './schemas/stitching'
import type { StitchLineVisualsSchema } from './schemas/stitchingVisuals'
import type { AssemblySchema } from './schemas/subProjects'
import { isDefined } from './utils/isDefined'

export type CreateTestAssemblyConfigSchema = HasIdSchema &
  HasRootSchema & {
    defaultPocketOpening?: string
    components?: ComponentSchema[]
    pocketItems?: PocketItemSchema[]
    pocketOpenings?: PocketOpeningSchema[]
    holes?: HoleSchema[]
    stitchLines?: StitchLineSchema[]
    stitchLineVisuals?: StitchLineVisualsSchema[]
    bindings?: Record<string, BindingSchema>
  }

export type CreateTestBindingFieldConfigSchema<Field extends BindingFieldSchema> = Partial<Field> &
  HasIdSchema &
  HasModelIdSchema & {
    path: Field['path']
  }

export type CreateTestComponentBoundsStitchLineConfigSchema = Partial<ComponentBoundsStitchLineSchema> &
  HasIdSchema & {
    target: ComponentBoundsStitchLineTargetSchema
  }

export type CreateTestTPocketStitchLineConfigSchema = Partial<TPocketStitchLineSchema> &
  HasIdSchema & {
    target: ComponentReferenceSchema
  }

export type CreateTestPocketClusterStitchLineConfigSchema = Partial<PocketClusterStitchLineSchema> &
  HasIdSchema & {
    target: ComponentFaceReferenceSchema
  }

export type CreateTestStitchLineVisualsConfigSchema = Partial<StitchLineVisualsSchema> & HasIdSchema

export type CreateTestBindingConfigSchema = Partial<BindingSchema> & HasIdSchema

const toRecord = <T extends { id: string }>(values: readonly T[]): Record<string, T> => {
  return Object.fromEntries(values.map((value) => [value.id, value]))
}

export const d = {
  point: (x: BigNumber.Value, y: BigNumber.Value): PointSchema => {
    return { x: new BigNumber(x), y: new BigNumber(y) }
  },

  rect: (config: Partial<NumberRectSchema> = {}): RectSchema => {
    const { x = 0, y = 0, width = 0, height = 0 } = config
    return {
      x: new BigNumber(x),
      y: new BigNumber(y),
      width: new BigNumber(width),
      height: new BigNumber(height),
    }
  },

  cornerRadius: (config: Partial<NumberCornerRadiusSchema> = {}): CornerRadiusSchema => {
    const { topLeft = 0, topRight = 0, bottomLeft = 0, bottomRight = 0 } = config
    return {
      topLeft: new BigNumber(topLeft),
      topRight: new BigNumber(topRight),
      bottomLeft: new BigNumber(bottomLeft),
      bottomRight: new BigNumber(bottomRight),
    }
  },

  linePathSegment: (config: Partial<LinePathSegmentSchema> = {}): LinePathSegmentSchema => {
    const { start = ORIGIN, end = ORIGIN, ...rest } = config
    return { ...rest, start, end, type: 'line-path-segment' }
  },

  arcPathSegment: (config: Partial<ArcPathSegmentSchema> = {}): ArcPathSegmentSchema => {
    const {
      start = ORIGIN,
      end = ORIGIN,
      radius = ZERO,
      reversed = false,
      center = ORIGIN,
      startAngle = 0,
      sweepAngle = 0,
    } = config
    return {
      type: 'arc-path-segment',
      start,
      end,
      radius,
      reversed,
      center,
      startAngle,
      sweepAngle,
    }
  },

  openPath: (config: Partial<OpenPathSchema> = {}): OpenPathSchema => {
    const { segments = [], ...rest } = config
    return { ...rest, segments, type: 'open-path' }
  },

  solidPath: (config: Partial<SolidPathSchema> = {}): SolidPathSchema => {
    const { segments = [], ...rest } = config
    return { ...rest, segments, type: 'solid-path' }
  },

  cutoutPath: (config: Partial<CutoutPathSchema> = {}): CutoutPathSchema => {
    const { segments = [], holes = [], ...rest } = config
    return { ...rest, segments, holes, type: 'cutout-path' }
  },

  combinedPaths: <T extends PathSchema>(config: Partial<CombinedPathsSchema<T>> = {}): CombinedPathsSchema<T> => {
    const { paths = [], ...rest } = config
    return { ...rest, paths, type: 'combined-paths' }
  },

  horizontalPlacement: (config: Partial<HorizontalPlacementSchema> = {}): Required<HorizontalPlacementSchema> => {
    return {
      ...defaultHorizontalPlacement,
      ...config,
      type: 'horizontal-placement',
    }
  },

  verticalPlacement: (config: Partial<VerticalPlacementSchema> = {}): Required<VerticalPlacementSchema> => {
    return {
      ...defaultVerticalPlacement,
      ...config,
      type: 'vertical-placement',
    }
  },

  anchoredPlacement: (config: Partial<AnchoredPlacementSchema> = {}): Required<AnchoredPlacementSchema> => {
    return {
      ...defaultAnchoredPlacement,
      ...config,
      type: 'anchored-placement',
    }
  },

  horizontalLayout: (config: Partial<HorizontalLayoutSchema> = {}): HorizontalLayoutSchema => {
    return {
      gap: 0,
      autoGap: false,
      anchor: 'start',
      ...config,
      type: 'horizontal-layout',
    }
  },

  verticalLayout: (config: Partial<VerticalLayoutSchema> = {}): VerticalLayoutSchema => {
    return {
      gap: 0,
      autoGap: false,
      anchor: 'start',
      ...config,
      type: 'vertical-layout',
    }
  },

  anchoredLayout: (config: Partial<AnchoredLayoutSchema> = {}): AnchoredLayoutSchema => {
    return {
      ...config,
      type: 'anchored-layout',
    }
  },

  pocketClusterLayout: (config: Partial<PocketClusterLayoutSchema> = {}): PocketClusterLayoutSchema => {
    return {
      pocketStep: 10,
      pocketOrientation: 'up',
      ...config,
      type: 'pocket-cluster-layout',
    }
  },

  face: (config: Partial<ComponentFaceSchema> = {}): ComponentFaceSchema => {
    return {
      layout: d.horizontalLayout(),
      children: [],
      ...config,
    }
  },

  assembly: ({
    id,
    root,
    defaultPocketOpening = 'opening',
    components = [],
    pocketItems = [],
    pocketOpenings = [],
    holes = [],
    stitchLines = [],
    stitchLineVisuals = [],
    bindings = {},
  }: CreateTestAssemblyConfigSchema): AssemblySchema => {
    return {
      type: 'assembly',
      id,
      ...(isDefined(root) ? { root } : {}),
      defaultPocketOpening,
      bindings,
      components: toRecord(components),
      pocketItems: toRecord(pocketItems),
      pocketOpenings: toRecord(pocketOpenings),
      holes: toRecord(holes),
      stitchLines: toRecord(stitchLines),
      stitchLineVisuals: toRecord(stitchLineVisuals),
    }
  },

  panel: ({ id, ...rest }: Partial<PanelSchema> & HasIdSchema): PanelSchema => {
    return {
      name: id,
      front: d.face(),
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
      width: 0,
      height: 0,
      autoWidth: false,
      autoHeight: false,
      topStretch: 0,
      rightStretch: 0,
      bottomStretch: 0,
      leftStretch: 0,
      material: true,
      ...rest,
      type: 'panel',
      id,
    }
  },

  frontPocket: ({ id, ...rest }: Partial<FrontPocketSchema> & HasIdSchema): FrontPocketSchema => {
    return {
      name: id,
      front: d.face(),
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
      openingId: 'opening',
      itemIds: [],
      itemCrossAxisOffset: 0,
      itemOpeningOffset: 0,
      ...rest,
      type: 'front-pocket',
      id,
    }
  },

  tPocket: ({ id, ...rest }: Partial<TPocketSchema> & HasIdSchema): TPocketSchema => {
    return {
      name: id,
      front: d.face(),
      openingId: 'opening',
      itemIds: [],
      itemCrossAxisOffset: 0,
      itemOpeningOffset: 0,
      tPocketTabWidth: 0,
      tPocketTaper: 0,
      ...rest,
      type: 't-pocket',
      id,
    }
  },

  hole: ({ id, ...rest }: Partial<HoleSchema> & HasIdSchema): HoleSchema => {
    return {
      name: id,
      placement: d.anchoredPlacement(),
      width: 0,
      height: 0,
      autoWidth: false,
      autoHeight: false,
      topStretch: 0,
      rightStretch: 0,
      bottomStretch: 0,
      leftStretch: 0,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
      target: { type: 'component-face', id: 'component', face: 'front' },
      ...rest,
      type: 'hole',
      id,
    }
  },

  pocketItem: ({ id, ...rest }: Partial<PocketItemSchema> & HasIdSchema): PocketItemSchema => {
    return {
      name: id,
      width: 0,
      height: 0,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
      ...rest,
      type: 'pocket-item',
      id,
    }
  },

  straightPocketOpening: ({
    id,
    ...rest
  }: Partial<StraightPocketOpeningSchema> & HasIdSchema): StraightPocketOpeningSchema => {
    return {
      name: id,
      ...rest,
      type: 'straight',
      id,
    }
  },

  recessedPocketOpening: ({
    id,
    ...rest
  }: Partial<RecessedPocketOpeningSchema> & HasIdSchema): RecessedPocketOpeningSchema => {
    return {
      name: id,
      recessOuterInset: 0,
      recessInnerOffset: 0,
      recessDepth: 0,
      recessOuterRadius: 0,
      recessInnerRadius: 0,
      ...rest,
      type: 'recessed',
      id,
    }
  },

  slantedPocketOpening: ({
    id,
    ...rest
  }: Partial<SlantedPocketOpeningSchema> & HasIdSchema): SlantedPocketOpeningSchema => {
    return {
      name: id,
      slantOffset: 0,
      slantSide: 'start',
      ...rest,
      type: 'slanted',
      id,
    }
  },

  opticalIllusionPocketOpening: ({
    id,
    ...rest
  }: Partial<OpticalIllusionPocketOpeningSchema> & HasIdSchema): OpticalIllusionPocketOpeningSchema => {
    return {
      name: id,
      illusionSide: 'start',
      illusionStartInset: 0,
      illusionEndInset: 0,
      illusionLeadingRadius: 0,
      illusionTrailingRadius: 0,
      ...rest,
      type: 'optical-illusion',
      id,
    }
  },

  componentBoundsStitchLine: ({
    id,
    target,
    ...rest
  }: CreateTestComponentBoundsStitchLineConfigSchema): ComponentBoundsStitchLineSchema => {
    return {
      name: id,
      target,
      startOffset: 0,
      endOffset: 0,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomRightRadius: 0,
      bottomLeftRadius: 0,
      autoCornerRadius: false,
      top: true,
      right: true,
      bottom: true,
      left: true,
      topLeftCorner: true,
      topRightCorner: true,
      bottomRightCorner: true,
      bottomLeftCorner: true,
      entry: { type: 'component', face: 'front' },
      stitchDirection: 'start-to-end',
      visualsId: 'visuals',
      ...rest,
      type: 'component-bounds-stitch-line',
      id,
    }
  },

  tPocketStitchLine: ({ id, target, ...rest }: CreateTestTPocketStitchLineConfigSchema): TPocketStitchLineSchema => {
    return {
      name: id,
      target,
      startOffset: 0,
      endOffset: 0,
      entry: { type: 'component', face: 'front' },
      stitchDirection: 'start-to-end',
      visualsId: 'visuals',
      ...rest,
      type: 't-pocket-stitch-line',
      id,
    }
  },

  pocketClusterStitchLine: ({
    id,
    target,
    ...rest
  }: CreateTestPocketClusterStitchLineConfigSchema): PocketClusterStitchLineSchema => {
    return {
      name: id,
      target,
      startOffset: 0,
      endOffset: 0,
      entry: { type: 'component', face: 'front' },
      stitchDirection: 'start-to-end',
      visualsId: 'visuals',
      ...rest,
      type: 'pocket-cluster-stitch-line',
      id,
    }
  },

  stitchLineVisuals: ({ id, ...rest }: CreateTestStitchLineVisualsConfigSchema): StitchLineVisualsSchema => {
    return {
      name: id,
      colors: {
        stitchHoleColor: '#000000',
        stitchLineColor: '#000000',
        threadColor: '#000000',
      },
      geometry: { stitchMargin: 0, stitchHoleDistance: 0 },
      appearance: { stitchLineThickness: 0, threadThickness: 0 },
      style: { type: 'slanted', stitchHoleLength: 0, stitchHoleThickness: 0 },
      ...rest,
      type: 'stitch-line-visuals',
      id,
    }
  },

  binding: ({ id, ...rest }: CreateTestBindingConfigSchema): BindingSchema => {
    return {
      fields: [],
      ...rest,
      type: 'binding',
      id,
    }
  },

  pocketItemBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<PocketItemBindingFieldSchema>): PocketItemBindingFieldSchema => {
    return {
      ...rest,
      type: 'pocket-item-binding-field',
      id,
      modelId,
      path,
    }
  },

  holeBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<HoleBindingFieldSchema>): HoleBindingFieldSchema => {
    return {
      ...rest,
      type: 'hole-binding-field',
      id,
      modelId,
      path,
    }
  },

  panelBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<PanelBindingFieldSchema>): PanelBindingFieldSchema => {
    return {
      ...rest,
      type: 'panel-binding-field',
      id,
      modelId,
      path,
    }
  },

  frontPocketBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<FrontPocketBindingFieldSchema>): FrontPocketBindingFieldSchema => {
    return {
      ...rest,
      type: 'front-pocket-binding-field',
      id,
      modelId,
      path,
    }
  },

  tPocketBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<TPocketBindingFieldSchema>): TPocketBindingFieldSchema => {
    return {
      ...rest,
      type: 't-pocket-binding-field',
      id,
      modelId,
      path,
    }
  },

  recessedPocketOpeningBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<RecessedPocketOpeningBindingFieldSchema>): RecessedPocketOpeningBindingFieldSchema => {
    return {
      ...rest,
      type: 'recessed-binding-field',
      id,
      modelId,
      path,
    }
  },

  slantedPocketOpeningBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<SlantedPocketOpeningBindingFieldSchema>): SlantedPocketOpeningBindingFieldSchema => {
    return {
      ...rest,
      type: 'slanted-binding-field',
      id,
      modelId,
      path,
    }
  },

  opticalIllusionPocketOpeningBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<OpticalIllusionPocketOpeningBindingFieldSchema>): OpticalIllusionPocketOpeningBindingFieldSchema => {
    return {
      ...rest,
      type: 'optical-illusion-binding-field',
      id,
      modelId,
      path,
    }
  },

  componentBoundsStitchLineBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<ComponentBoundsStitchLineBindingFieldSchema>): ComponentBoundsStitchLineBindingFieldSchema => {
    return {
      ...rest,
      type: 'component-bounds-stitch-line-binding-field',
      id,
      modelId,
      path,
    }
  },

  tPocketStitchLineBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<TPocketStitchLineBindingFieldSchema>): TPocketStitchLineBindingFieldSchema => {
    return {
      ...rest,
      type: 't-pocket-stitch-line-binding-field',
      id,
      modelId,
      path,
    }
  },

  pocketClusterStitchLineBindingField: ({
    id,
    modelId,
    path,
    ...rest
  }: CreateTestBindingFieldConfigSchema<PocketClusterStitchLineBindingFieldSchema>): PocketClusterStitchLineBindingFieldSchema => {
    return {
      ...rest,
      type: 'pocket-cluster-stitch-line-binding-field',
      id,
      modelId,
      path,
    }
  },
}
