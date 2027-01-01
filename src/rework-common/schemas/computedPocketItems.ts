import type { HasTypeSchema } from './common'
import type {
  HasBoundingRectSchema,
  HasComputedCornerRadiusSchema,
  HasPathSchema,
  HasPocketItemReferenceSchema,
} from './computedCommon'

export type ComputedPocketItemSchema = HasTypeSchema<'computed-pocket-item'> &
  HasPathSchema &
  HasComputedCornerRadiusSchema &
  HasBoundingRectSchema &
  HasPocketItemReferenceSchema
