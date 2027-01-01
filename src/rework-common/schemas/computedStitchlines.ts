import type {
  ComponentBoundsStitchLineTargetSchema,
  HasResolvedEntryComponentSchema,
  HasResolvedExitComponentSchema,
  HasTargetReferenceSchema,
  HasTypeSchema,
  TargetReferenceSchema,
} from './common'
import type {
  HasBoundingRectSchema,
  HasCenterPointSchema,
  HasEndPointSchema,
  HasLineSchema,
  HasPathSchema,
  HasRotationSchema,
  HasStartPointSchema,
  HasStitchCornerRadiusSchema,
  HasStitchCornerSchema,
  HasStitchLineReferenceSchema,
  HasStitchSideSchema,
} from './computedCommon'
import type { CornerRadiusSchema } from './geometry'
import type { StitchLineSchema, StitchSideSchema } from './stitching'

export type ComputedStitchHoleSchema = HasCenterPointSchema & HasRotationSchema & HasLineSchema

export type ComputedStitchSchema = HasLineSchema

export type StitchSidePathFragment = HasTypeSchema<'side'> &
  HasStartPointSchema &
  HasEndPointSchema &
  HasStitchSideSchema

export type StitchCornerPathFragment = HasTypeSchema<'corner'> &
  HasStartPointSchema &
  HasEndPointSchema &
  HasCenterPointSchema &
  HasStitchCornerSchema &
  HasStitchCornerRadiusSchema

export type StitchPathFragment = StitchSidePathFragment | StitchCornerPathFragment

export type ComputedStitchRouteSchema = HasBoundingRectSchema &
  HasPathSchema &
  HasStitchLineReferenceSchema &
  HasTargetReferenceSchema<ComponentBoundsStitchLineTargetSchema> &
  HasResolvedEntryComponentSchema &
  HasResolvedExitComponentSchema & {
    fragments: StitchPathFragment[]
    holes: ComputedStitchHoleSchema[]
    isClosed: boolean
    stitches: ComputedStitchSchema[]
    labelPosition: StitchSideSchema
  }

export type ComputedStitchLineSchema = HasBoundingRectSchema &
  HasStitchLineReferenceSchema &
  HasTypeSchema<StitchLineSchema['type']> &
  HasTargetReferenceSchema<TargetReferenceSchema> & {
    autoComputedCornerRadius: CornerRadiusSchema
    routes: ComputedStitchRouteSchema[]
  }
