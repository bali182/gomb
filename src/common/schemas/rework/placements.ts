import { HasAnchorSchema, HasAnchorsSchema, HasTypeSchema, HasXYOffsetSchema } from './common'

export type HorizontalPlacementSchema = HasTypeSchema<'horizontal-placement'> & HasAnchorSchema
export type VerticalPlacementSchema = HasTypeSchema<'vertical-placement'> & HasAnchorSchema
export type AnchoredPlacementSchema = HasTypeSchema<'anchored-placement'> & HasAnchorsSchema & HasXYOffsetSchema

export type ComponentPlacementSchema = HorizontalPlacementSchema | VerticalPlacementSchema | AnchoredPlacementSchema
