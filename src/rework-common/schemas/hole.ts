import {
  ComponentFaceReferenceSchema,
  HasAnchorsSchema,
  HasAutoSizeSchema,
  HasCornerRadiusSchema,
  HasIdSchema,
  HasNameSchema,
  HasSizeSchema,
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
  HasSizeSchema &
  HasAutoSizeSchema &
  HasStretchSchema &
  HasCornerRadiusSchema &
  HasTargetReferenceSchema<ComponentFaceReferenceSchema>
