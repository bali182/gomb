import type { ComponentFaceReferenceSchema, HasTargetReferenceSchema } from './common'
import type {
  HasBoundingRectSchema,
  HasComputedCornerRadiusSchema,
  HasHighlightPathSchema,
  HasHoleReferenceSchema,
  HasLayoutBoundingRectSchema,
  HasPathSchema,
} from './computedCommon'

export type ComputedHoleSchema = HasPathSchema &
  HasBoundingRectSchema &
  HasTargetReferenceSchema<ComponentFaceReferenceSchema> &
  HasLayoutBoundingRectSchema &
  HasComputedCornerRadiusSchema &
  HasHoleReferenceSchema &
  HasHighlightPathSchema
