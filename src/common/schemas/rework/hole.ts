import {
  ComponentFaceReferenceSchema,
  HasAnchorsSchema,
  HasAutoSizeSchema,
  HasCornerRadiusSchema,
  HasIdSchema,
  HasNameSchema,
  HasStretchSchema,
  HasTargetReferenceSchema,
  HasTypeSchema,
  HasXYOffsetSchema,
} from './common'

export type HoleSchema = HasTypeSchema<'hole'> &
  HasIdSchema &
  HasNameSchema &
  HasAnchorsSchema &
  HasXYOffsetSchema &
  HasAutoSizeSchema &
  HasStretchSchema &
  HasCornerRadiusSchema &
  HasTargetReferenceSchema<ComponentFaceReferenceSchema>
