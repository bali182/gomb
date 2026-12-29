import {
  ComponentFaceReferenceSchema,
  HasAutoSizeSchema,
  HasComponentPlacementSchema,
  HasCornerRadiusSchema,
  HasIdSchema,
  HasNameSchema,
  HasSizeSchema,
  HasStretchSchema,
  HasTargetReferenceSchema,
  HasTypeSchema,
} from './common'

export type HoleSchema = HasTypeSchema<'hole'> &
  HasIdSchema &
  HasNameSchema &
  HasComponentPlacementSchema &
  HasSizeSchema &
  HasAutoSizeSchema &
  HasStretchSchema &
  HasCornerRadiusSchema &
  HasTargetReferenceSchema<ComponentFaceReferenceSchema>
