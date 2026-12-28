import { isRecord } from '../../common/utils/isRecord'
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
import type { AssemblyItemSchema } from '../schemas/modelObject'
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

export const narrowers = {
  is: {
    assembly: (input: SubProjectSchema): input is AssemblySchema => hasType(input, 'assembly'),
    computedAssembly: (input: ComputedSubProjectSchema): input is ComputedAssemblySchema =>
      hasType(input, 'computed-assembly'),
    binding: (input: AssemblyItemSchema): input is BindingSchema => hasType(input, 'binding'),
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
    component: (input: AssemblyItemSchema): input is ComponentSchema =>
      hasOneOfType(input, 'panel', 'front-pocket', 't-pocket'),
    panel: (input: AssemblyItemSchema): input is PanelSchema => hasType(input, 'panel'),
    pocket: (input: AssemblyItemSchema): input is PocketSchema => hasOneOfType(input, 'front-pocket', 't-pocket'),
    frontPocket: (input: AssemblyItemSchema): input is FrontPocketSchema => hasType(input, 'front-pocket'),
    tPocket: (input: AssemblyItemSchema): input is TPocketSchema => hasType(input, 't-pocket'),
    pocketItem: (input: AssemblyItemSchema): input is PocketItemSchema => hasType(input, 'pocket-item'),
    hole: (input: AssemblyItemSchema): input is HoleSchema => hasType(input, 'hole'),
    pocketOpening: (input: AssemblyItemSchema): input is PocketOpeningSchema =>
      hasOneOfType(input, 'straight', 'slanted', 'recessed', 'optical-illusion'),
    straightPocketOpening: (input: PocketOpeningSchema): input is StraightPocketOpeningSchema =>
      hasType(input, 'straight'),
    slantedPocketOpening: (input: PocketOpeningSchema): input is SlantedPocketOpeningSchema =>
      hasType(input, 'slanted'),
    recessedPocketOpening: (input: PocketOpeningSchema): input is RecessedPocketOpeningSchema =>
      hasType(input, 'recessed'),
    opticalIllusionPocketOpening: (input: PocketOpeningSchema): input is OpticalIllusionPocketOpeningSchema =>
      hasType(input, 'optical-illusion'),
    stitchLine: (input: AssemblyItemSchema): input is StitchLineSchema =>
      hasOneOfType(input, 'component-bounds-stitch-line', 't-pocket-stitch-line', 'pocket-cluster-stitch-line'),
    componentBoundsStitchLine: (input: AssemblyItemSchema): input is ComponentBoundsStitchLineSchema =>
      hasType(input, 'component-bounds-stitch-line'),
    tPocketStitchLine: (input: AssemblyItemSchema): input is TPocketStitchLineSchema =>
      hasType(input, 't-pocket-stitch-line'),
    pocketClusterStitchLine: (input: AssemblyItemSchema): input is PocketClusterStitchLineSchema =>
      hasType(input, 'pocket-cluster-stitch-line'),
    stitchLineVisual: (input: AssemblyItemSchema): input is StitchLineVisualsSchema =>
      hasType(input, 'stitch-line-visuals'),
    computedPanel: (input: ComputedComponentSchema): input is ComputedPanelSchema => hasType(input, 'computed-panel'),
    computedFrontPocket: (input: ComputedComponentSchema): input is ComputedFrontPocketSchema =>
      hasType(input, 'computed-front-pocket'),
    computedTPocket: (input: ComputedComponentSchema): input is ComputedTPocketSchema =>
      hasType(input, 'computed-t-pocket'),
    issue: (input: unknown): input is IssueSchema => {
      return (
        isRecord(input) &&
        typeof input.message === 'string' &&
        (input.severity === 'error' || input.severity === 'warning' || input.severity === 'info')
      )
    },
  },
  assert: {
    bindingValue: (input: unknown): BindingValueSchema => {
      if (!narrowers.is.bindingValue(input)) {
        throw new Error('Expected a binding value.')
      }
      return input
    },
    assembly: (input: SubProjectSchema): AssemblySchema => assertType(input, 'assembly'),
    computedAssembly: (input: ComputedSubProjectSchema): ComputedAssemblySchema =>
      assertType(input, 'computed-assembly'),
    binding: (input: AssemblyItemSchema): BindingSchema => assertType(input, 'binding'),
    component: (input: AssemblyItemSchema): ComponentSchema => assertOneOf(input, 'panel', 'front-pocket', 't-pocket'),
    panel: (input: AssemblyItemSchema): PanelSchema => assertType(input, 'panel'),
    pocket: (input: AssemblyItemSchema): PocketSchema => assertOneOf(input, 'front-pocket', 't-pocket'),
    frontPocket: (input: AssemblyItemSchema): FrontPocketSchema => assertType(input, 'front-pocket'),
    tPocket: (input: AssemblyItemSchema): TPocketSchema => assertType(input, 't-pocket'),
    pocketItem: (input: AssemblyItemSchema): PocketItemSchema => assertType(input, 'pocket-item'),
    hole: (input: AssemblyItemSchema): HoleSchema => assertType(input, 'hole'),
    pocketOpening: (input: AssemblyItemSchema): PocketOpeningSchema =>
      assertOneOf(input, 'straight', 'slanted', 'recessed', 'optical-illusion'),
    straightPocketOpening: (input: PocketOpeningSchema): StraightPocketOpeningSchema => assertType(input, 'straight'),
    slantedPocketOpening: (input: PocketOpeningSchema): SlantedPocketOpeningSchema => assertType(input, 'slanted'),
    recessedPocketOpening: (input: PocketOpeningSchema): RecessedPocketOpeningSchema => assertType(input, 'recessed'),
    opticalIllusionPocketOpening: (input: PocketOpeningSchema): OpticalIllusionPocketOpeningSchema =>
      assertType(input, 'optical-illusion'),
    stitchLine: (input: AssemblyItemSchema): StitchLineSchema =>
      assertOneOf(input, 'component-bounds-stitch-line', 't-pocket-stitch-line', 'pocket-cluster-stitch-line'),
    componentBoundsStitchLine: (input: AssemblyItemSchema): ComponentBoundsStitchLineSchema =>
      assertType(input, 'component-bounds-stitch-line'),
    tPocketStitchLine: (input: AssemblyItemSchema): TPocketStitchLineSchema =>
      assertType(input, 't-pocket-stitch-line'),
    pocketClusterStitchLine: (input: AssemblyItemSchema): PocketClusterStitchLineSchema =>
      assertType(input, 'pocket-cluster-stitch-line'),
    stitchLineVisual: (input: AssemblyItemSchema): StitchLineVisualsSchema => assertType(input, 'stitch-line-visuals'),
    computedPanel: (input: ComputedComponentSchema): ComputedPanelSchema => assertType(input, 'computed-panel'),
    computedFrontPocket: (input: ComputedComponentSchema): ComputedFrontPocketSchema =>
      assertType(input, 'computed-front-pocket'),
    computedTPocket: (input: ComputedComponentSchema): ComputedTPocketSchema => assertType(input, 'computed-t-pocket'),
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
