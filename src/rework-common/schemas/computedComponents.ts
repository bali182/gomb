import type { HasChildrenSchema, HasTypeSchema } from './common'
import type {
  HasBoundingRectSchema,
  HasComponentReferenceSchema,
  HasComputedBackFaceSchema,
  HasComputedCornerRadiusSchema,
  HasComputedFrontFaceSchema,
  HasComputedLayoutGapSchema,
  HasComputedPocketItemSchema,
  HasLayoutBoundingRectSchema,
  HasOpeningPathSchema,
  HasPathSchema,
} from './computedCommon'

export type ComputedComponentFaceSchema = HasChildrenSchema &
  HasLayoutBoundingRectSchema &
  Partial<HasComputedLayoutGapSchema>

export type ComputedPanelSchema = HasTypeSchema<'computed-panel'> &
  HasPathSchema &
  HasBoundingRectSchema &
  HasComponentReferenceSchema &
  HasComputedCornerRadiusSchema &
  HasComputedFrontFaceSchema &
  HasComputedBackFaceSchema

export type ComputedFrontPocketSchema = HasTypeSchema<'computed-front-pocket'> &
  HasPathSchema &
  HasBoundingRectSchema &
  HasComponentReferenceSchema &
  HasOpeningPathSchema &
  HasComputedCornerRadiusSchema &
  HasComputedPocketItemSchema &
  HasComputedFrontFaceSchema &
  HasComputedBackFaceSchema

export type ComputedTPocketSchema = HasTypeSchema<'computed-t-pocket'> &
  HasPathSchema &
  HasBoundingRectSchema &
  HasComponentReferenceSchema &
  HasOpeningPathSchema &
  HasComputedCornerRadiusSchema &
  HasComputedPocketItemSchema &
  HasComputedFrontFaceSchema &
  HasComputedBackFaceSchema

export type ComputedComponentSchema = ComputedPanelSchema | ComputedFrontPocketSchema | ComputedTPocketSchema
