import type { BindingSchema, BindingValueSchema } from '../schemas/bindings'
import type { HasTypeSchema } from '../schemas/common'
import type {
  ComponentSchema,
  FrontPocketSchema,
  PanelSchema,
  PocketSchema,
  TPocketSchema,
} from '../schemas/components'
import type {
  ComputedComponentSchema,
  ComputedFrontPocketSchema,
  ComputedPanelSchema,
  ComputedTPocketSchema,
} from '../schemas/computedComponents'
import type { ComputedAssemblySchema, ComputedSubProjectSchema } from '../schemas/computedSubProjects'
import type { HoleSchema } from '../schemas/hole'
import type { IssueSchema } from '../schemas/issues'
import type {
  AnchoredLayoutSchema,
  ComponentLayoutSchema,
  HorizontalLayoutSchema,
  PocketClusterLayoutSchema,
  VerticalLayoutSchema,
} from '../schemas/layouts'
import type { AssemblyItemSchema } from '../schemas/modelObject'
import type { ArcPathSegmentSchema, LinePathSegmentSchema, PathSegmentSchema } from '../schemas/pathSegments'
import type { ClosedPathSchema, CutoutPathSchema, OpenPathSchema, PathSchema, SolidPathSchema } from '../schemas/paths'
import type {
  AnchoredPlacementSchema,
  ComponentPlacementSchema,
  HorizontalPlacementSchema,
  VerticalPlacementSchema,
} from '../schemas/placements'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type {
  OpticalIllusionPocketOpeningSchema,
  PocketOpeningSchema,
  RecessedPocketOpeningSchema,
  SlantedPocketOpeningSchema,
  StraightPocketOpeningSchema,
} from '../schemas/pocketOpenings'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  StitchLineSchema,
  TPocketStitchLineSchema,
} from '../schemas/stitching'
import type { StitchLineVisualsSchema } from '../schemas/stitchingVisuals'
import type { AssemblySchema, SubProjectSchema } from '../schemas/subProjects'
import { isRecord } from './isRecord'

export const narrowers = {
  is: {
    assembly: (input: SubProjectSchema): input is AssemblySchema => {
      return hasType(input, 'assembly')
    },
    binding: (input: AssemblyItemSchema): input is BindingSchema => {
      return hasType(input, 'binding')
    },
    bindingValue: (input: unknown): input is BindingValueSchema => {
      if (Array.isArray(input)) {
        return true
      }
      return (
        typeof input === 'undefined' ||
        typeof input === 'string' ||
        typeof input === 'number' ||
        typeof input === 'boolean'
      )
    },
    component: (input: AssemblyItemSchema): input is ComponentSchema => {
      return hasOneOfType(input, 'panel', 'front-pocket', 't-pocket')
    },
    panel: (input: AssemblyItemSchema): input is PanelSchema => {
      return hasType(input, 'panel')
    },
    pocket: (input: AssemblyItemSchema): input is PocketSchema => {
      return hasOneOfType(input, 'front-pocket', 't-pocket')
    },
    frontPocket: (input: AssemblyItemSchema): input is FrontPocketSchema => {
      return hasType(input, 'front-pocket')
    },
    tPocket: (input: AssemblyItemSchema): input is TPocketSchema => {
      return hasType(input, 't-pocket')
    },
    hole: (input: AssemblyItemSchema): input is HoleSchema => {
      return hasType(input, 'hole')
    },
    pocketItem: (input: AssemblyItemSchema): input is PocketItemSchema => {
      return hasType(input, 'pocket-item')
    },
    pocketOpening: (input: AssemblyItemSchema): input is PocketOpeningSchema => {
      return hasOneOfType(input, 'straight', 'slanted', 'recessed', 'optical-illusion')
    },
    straightPocketOpening: (input: PocketOpeningSchema): input is StraightPocketOpeningSchema => {
      return hasType(input, 'straight')
    },
    slantedPocketOpening: (input: PocketOpeningSchema): input is SlantedPocketOpeningSchema => {
      return hasType(input, 'slanted')
    },
    recessedPocketOpening: (input: PocketOpeningSchema): input is RecessedPocketOpeningSchema => {
      return hasType(input, 'recessed')
    },
    opticalIllusionPocketOpening: (input: PocketOpeningSchema): input is OpticalIllusionPocketOpeningSchema => {
      return hasType(input, 'optical-illusion')
    },
    stitchLine: (input: AssemblyItemSchema): input is StitchLineSchema => {
      return hasOneOfType(input, 'component-bounds-stitch-line', 't-pocket-stitch-line', 'pocket-cluster-stitch-line')
    },
    componentBoundsStitchLine: (input: AssemblyItemSchema): input is ComponentBoundsStitchLineSchema => {
      return hasType(input, 'component-bounds-stitch-line')
    },
    tPocketStitchLine: (input: AssemblyItemSchema): input is TPocketStitchLineSchema => {
      return hasType(input, 't-pocket-stitch-line')
    },
    pocketClusterStitchLine: (input: AssemblyItemSchema): input is PocketClusterStitchLineSchema => {
      return hasType(input, 'pocket-cluster-stitch-line')
    },
    stitchLineVisual: (input: AssemblyItemSchema): input is StitchLineVisualsSchema => {
      return hasType(input, 'stitch-line-visuals')
    },
    layout: (input: ComponentLayoutSchema): input is ComponentLayoutSchema => {
      return hasOneOfType(input, 'horizontal-layout', 'vertical-layout', 'anchored-layout', 'pocket-cluster-layout')
    },
    horizontalLayout: (input: ComponentLayoutSchema): input is HorizontalLayoutSchema => {
      return hasType(input, 'horizontal-layout')
    },
    verticalLayout: (input: ComponentLayoutSchema): input is VerticalLayoutSchema => {
      return hasType(input, 'vertical-layout')
    },
    anchoredLayout: (input: ComponentLayoutSchema): input is AnchoredLayoutSchema => {
      return hasType(input, 'anchored-layout')
    },
    pocketClusterLayout: (input: ComponentLayoutSchema): input is PocketClusterLayoutSchema => {
      return hasType(input, 'pocket-cluster-layout')
    },
    placement: (input: ComponentPlacementSchema): input is ComponentPlacementSchema => {
      return hasOneOfType(input, 'horizontal-placement', 'vertical-placement', 'anchored-placement')
    },
    horizontalPlacement: (input: ComponentPlacementSchema): input is HorizontalPlacementSchema => {
      return hasType(input, 'horizontal-placement')
    },
    verticalPlacement: (input: ComponentPlacementSchema): input is VerticalPlacementSchema => {
      return hasType(input, 'vertical-placement')
    },
    anchoredPlacement: (input: ComponentPlacementSchema): input is AnchoredPlacementSchema => {
      return hasType(input, 'anchored-placement')
    },
    computedAssembly: (input: ComputedSubProjectSchema): input is ComputedAssemblySchema => {
      return hasType(input, 'computed-assembly')
    },
    computedPanel: (input: ComputedComponentSchema): input is ComputedPanelSchema => {
      return hasType(input, 'computed-panel')
    },
    computedFrontPocket: (input: ComputedComponentSchema): input is ComputedFrontPocketSchema => {
      return hasType(input, 'computed-front-pocket')
    },
    computedTPocket: (input: ComputedComponentSchema): input is ComputedTPocketSchema => {
      return hasType(input, 'computed-t-pocket')
    },
    linePathSegment: (input: PathSegmentSchema): input is LinePathSegmentSchema => {
      return hasType(input, 'line-path-segment')
    },
    arcPathSegment: (input: PathSegmentSchema): input is ArcPathSegmentSchema => {
      return hasType(input, 'arc-path-segment')
    },
    openPath: (input: PathSchema): input is OpenPathSchema => {
      return hasType(input, 'open-path')
    },
    solidPath: (input: PathSchema): input is SolidPathSchema => {
      return hasType(input, 'solid-path')
    },
    cutoutPath: (input: PathSchema): input is CutoutPathSchema => {
      return hasType(input, 'cutout-path')
    },
    closedPath: (input: PathSchema): input is ClosedPathSchema => {
      return hasOneOfType(input, 'solid-path', 'cutout-path')
    },
    issue: (input: unknown): input is IssueSchema => {
      return (
        isRecord(input) &&
        typeof input.message === 'string' &&
        (input.severity === 'error' || input.severity === 'warning' || input.severity === 'info')
      )
    },
  },
  assert: {
    assembly: (input: SubProjectSchema): AssemblySchema => {
      return assertType(input, 'assembly')
    },
    binding: (input: AssemblyItemSchema): BindingSchema => {
      return assertType(input, 'binding')
    },
    bindingValue: (input: unknown): BindingValueSchema => {
      if (!narrowers.is.bindingValue(input)) {
        throw new Error('Expected a binding value.')
      }
      return input
    },
    component: (input: AssemblyItemSchema): ComponentSchema => {
      return assertOneOf(input, 'panel', 'front-pocket', 't-pocket')
    },
    panel: (input: AssemblyItemSchema): PanelSchema => {
      return assertType(input, 'panel')
    },
    pocket: (input: AssemblyItemSchema): PocketSchema => {
      return assertOneOf(input, 'front-pocket', 't-pocket')
    },
    frontPocket: (input: AssemblyItemSchema): FrontPocketSchema => {
      return assertType(input, 'front-pocket')
    },
    tPocket: (input: AssemblyItemSchema): TPocketSchema => {
      return assertType(input, 't-pocket')
    },
    hole: (input: AssemblyItemSchema): HoleSchema => {
      return assertType(input, 'hole')
    },
    pocketItem: (input: AssemblyItemSchema): PocketItemSchema => {
      return assertType(input, 'pocket-item')
    },
    pocketOpening: (input: AssemblyItemSchema): PocketOpeningSchema => {
      return assertOneOf(input, 'straight', 'slanted', 'recessed', 'optical-illusion')
    },
    straightPocketOpening: (input: PocketOpeningSchema): StraightPocketOpeningSchema => {
      return assertType(input, 'straight')
    },
    slantedPocketOpening: (input: PocketOpeningSchema): SlantedPocketOpeningSchema => {
      return assertType(input, 'slanted')
    },
    recessedPocketOpening: (input: PocketOpeningSchema): RecessedPocketOpeningSchema => {
      return assertType(input, 'recessed')
    },
    opticalIllusionPocketOpening: (input: PocketOpeningSchema): OpticalIllusionPocketOpeningSchema => {
      return assertType(input, 'optical-illusion')
    },
    stitchLine: (input: AssemblyItemSchema): StitchLineSchema => {
      return assertOneOf(input, 'component-bounds-stitch-line', 't-pocket-stitch-line', 'pocket-cluster-stitch-line')
    },
    componentBoundsStitchLine: (input: AssemblyItemSchema): ComponentBoundsStitchLineSchema => {
      return assertType(input, 'component-bounds-stitch-line')
    },
    tPocketStitchLine: (input: AssemblyItemSchema): TPocketStitchLineSchema => {
      return assertType(input, 't-pocket-stitch-line')
    },
    pocketClusterStitchLine: (input: AssemblyItemSchema): PocketClusterStitchLineSchema => {
      return assertType(input, 'pocket-cluster-stitch-line')
    },
    stitchLineVisual: (input: AssemblyItemSchema): StitchLineVisualsSchema => {
      return assertType(input, 'stitch-line-visuals')
    },
    layout: (input: ComponentLayoutSchema): ComponentLayoutSchema => {
      return assertOneOf(input, 'horizontal-layout', 'vertical-layout', 'anchored-layout', 'pocket-cluster-layout')
    },
    horizontalLayout: (input: ComponentLayoutSchema): HorizontalLayoutSchema => {
      return assertType(input, 'horizontal-layout')
    },
    verticalLayout: (input: ComponentLayoutSchema): VerticalLayoutSchema => {
      return assertType(input, 'vertical-layout')
    },
    anchoredLayout: (input: ComponentLayoutSchema): AnchoredLayoutSchema => {
      return assertType(input, 'anchored-layout')
    },
    pocketClusterLayout: (input: ComponentLayoutSchema): PocketClusterLayoutSchema => {
      return assertType(input, 'pocket-cluster-layout')
    },
    placement: (input: ComponentPlacementSchema): ComponentPlacementSchema => {
      return assertOneOf(input, 'horizontal-placement', 'vertical-placement', 'anchored-placement')
    },
    horizontalPlacement: (input: ComponentPlacementSchema): HorizontalPlacementSchema => {
      return assertType(input, 'horizontal-placement')
    },
    verticalPlacement: (input: ComponentPlacementSchema): VerticalPlacementSchema => {
      return assertType(input, 'vertical-placement')
    },
    anchoredPlacement: (input: ComponentPlacementSchema): AnchoredPlacementSchema => {
      return assertType(input, 'anchored-placement')
    },
    computedAssembly: (input: ComputedSubProjectSchema): ComputedAssemblySchema => {
      return assertType(input, 'computed-assembly')
    },
    computedPanel: (input: ComputedComponentSchema): ComputedPanelSchema => {
      return assertType(input, 'computed-panel')
    },
    computedFrontPocket: (input: ComputedComponentSchema): ComputedFrontPocketSchema => {
      return assertType(input, 'computed-front-pocket')
    },
    computedTPocket: (input: ComputedComponentSchema): ComputedTPocketSchema => {
      return assertType(input, 'computed-t-pocket')
    },
    linePathSegment: (input: PathSegmentSchema): LinePathSegmentSchema => {
      return assertType(input, 'line-path-segment')
    },
    arcPathSegment: (input: PathSegmentSchema): ArcPathSegmentSchema => {
      return assertType(input, 'arc-path-segment')
    },
    openPath: (input: PathSchema): OpenPathSchema => {
      return assertType(input, 'open-path')
    },
    solidPath: (input: PathSchema): SolidPathSchema => {
      return assertType(input, 'solid-path')
    },
    cutoutPath: (input: PathSchema): CutoutPathSchema => {
      return assertType(input, 'cutout-path')
    },
    closedPath: (input: PathSchema): ClosedPathSchema => {
      return assertOneOf(input, 'solid-path', 'cutout-path')
    },
  },
}

const hasType = <Data, CurrentType extends string, ExpectedType extends CurrentType>(
  input: Data & HasTypeSchema<CurrentType>,
  expectedType: ExpectedType,
): input is Data & HasTypeSchema<ExpectedType> => {
  return input.type === expectedType
}

const assertType = <Data, CurrentType extends string, ExpectedType extends CurrentType>(
  input: Data & HasTypeSchema<CurrentType>,
  expectedType: ExpectedType,
): Data & HasTypeSchema<ExpectedType> => {
  if (!hasType(input, expectedType)) {
    throw new Error(`Expected type='${expectedType}', but was '${input.type}'.`)
  }
  return input
}

const hasOneOfType = <Data, CurrentType extends string, ExpectedTypes extends readonly [CurrentType, ...CurrentType[]]>(
  input: Data & HasTypeSchema<CurrentType>,
  ...expectedTypes: ExpectedTypes
): input is Data & HasTypeSchema<ExpectedTypes[number]> => {
  return expectedTypes.some((expectedType) => input.type === expectedType)
}

const assertOneOf = <Data, CurrentType extends string, ExpectedTypes extends readonly [CurrentType, ...CurrentType[]]>(
  input: Data & HasTypeSchema<CurrentType>,
  ...expectedTypes: ExpectedTypes
): Data & HasTypeSchema<ExpectedTypes[number]> => {
  if (!hasOneOfType(input, ...expectedTypes)) {
    throw new Error(`Expected type to be one of '${expectedTypes.join("', '")}', but was '${input.type}'.`)
  }
  return input
}
