import { HasAnchorSchema, HasAnchorsSchema, HasTypeSchema, HasXYOffsetSchema } from './common'

export type HorizontalPlacementSchema = HasTypeSchema<'horizontal-placement'> & Partial<HasAnchorSchema>
export type VerticalPlacementSchema = HasTypeSchema<'vertical-placement'> & Partial<HasAnchorSchema>
export type AnchoredPlacementSchema = HasTypeSchema<'anchored-placement'> &
  Partial<HasAnchorsSchema & HasXYOffsetSchema>

export type ComponentPlacementSchema = HorizontalPlacementSchema | VerticalPlacementSchema | AnchoredPlacementSchema
