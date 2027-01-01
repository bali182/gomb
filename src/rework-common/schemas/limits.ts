import type { HasCornerRadiusSchema, HasPocketStepSchema, HasStretchSchema, HasTypeSchema } from './common'
import type { FrontPocketSchema, PanelSchema, TPocketSchema } from './components'
import type { HoleSchema } from './hole'
import type { NumericFieldLimitsSchema, NumericLimitsSchema } from './limitsCommon'
import type { PocketItemSchema } from './pocketItem'
import type {
  OpticalIllusionPocketOpeningSchema,
  RecessedPocketOpeningSchema,
  SlantedPocketOpeningSchema,
  StraightPocketOpeningSchema,
} from './pocketOpenings'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  TPocketStitchLineSchema,
} from './stitching'

export type StraightPocketOpeningLimitsSchema = NumericLimitsSchema<StraightPocketOpeningSchema, HasTypeSchema>
export type RecessedPocketOpeningLimitsSchema = NumericLimitsSchema<RecessedPocketOpeningSchema, HasTypeSchema>
export type SlantedPocketOpeningLimitsSchema = NumericLimitsSchema<SlantedPocketOpeningSchema, HasTypeSchema>
export type OpticalIllusionPocketOpeningLimitsSchema = NumericLimitsSchema<
  OpticalIllusionPocketOpeningSchema,
  HasTypeSchema
>

export type PocketOpeningLimitsSchema =
  | StraightPocketOpeningLimitsSchema
  | RecessedPocketOpeningLimitsSchema
  | SlantedPocketOpeningLimitsSchema
  | OpticalIllusionPocketOpeningLimitsSchema

export type PanelLimitsSchema = NumericLimitsSchema<PanelSchema, HasTypeSchema>

export type FrontPocketLimitsSchema = NumericLimitsSchema<FrontPocketSchema, HasTypeSchema> & {
  opening: PocketOpeningLimitsSchema
}

export type TPocketLimitsSchema = NumericLimitsSchema<TPocketSchema, HasTypeSchema> & {
  opening: PocketOpeningLimitsSchema
}

export type ComponentLimitsSchema = PanelLimitsSchema | FrontPocketLimitsSchema | TPocketLimitsSchema

export type HoleLimitsSchema = NumericLimitsSchema<HoleSchema, HasTypeSchema>

export type PocketItemLimitsSchema = NumericLimitsSchema<PocketItemSchema, HasTypeSchema>

export type ComponentBoundsStitchLineLimitsSchema = NumericLimitsSchema<ComponentBoundsStitchLineSchema, HasTypeSchema>

export type TPocketStitchLineLimitsSchema = NumericLimitsSchema<TPocketStitchLineSchema, HasTypeSchema>

export type PocketClusterStitchLineLimitsSchema = NumericLimitsSchema<PocketClusterStitchLineSchema, HasTypeSchema>

export type StitchLineLimitsSchema =
  | ComponentBoundsStitchLineLimitsSchema
  | TPocketStitchLineLimitsSchema
  | PocketClusterStitchLineLimitsSchema

export type CornerRadiusLimitsSchema = Partial<Record<keyof HasCornerRadiusSchema, NumericFieldLimitsSchema>>

export type StretchLimitsSchema = Record<keyof HasStretchSchema, NumericFieldLimitsSchema>

export type PocketStepLimitsSchema = NumericLimitsSchema<HasPocketStepSchema>

export type AssemblyLimitsSchema = {
  pocketItems: Record<string, PocketItemLimitsSchema>
  components: Record<string, ComponentLimitsSchema>
  holes: Record<string, HoleLimitsSchema>
  stitchLines: Record<string, StitchLineLimitsSchema>
}
