import {
  ComponentBoundsStitchLineTargetSchema,
  ComponentFaceReferenceSchema,
  ComponentReferenceSchema,
  HasAutoCornerRadiusSchema,
  HasCornerRadiusSchema,
  HasEntryComponentSchema,
  HasExitComponentSchema,
  HasIdSchema,
  HasNameSchema,
  HasOffsetsSchema,
  HasStitchDirectionSchema,
  HasStitchedCornersSchema,
  HasStitchedSidesSchema,
  HasTargetReferenceSchema,
  HasTypeSchema,
} from './common'

export type ComponentBoundsStitchLineOwnSchema = HasOffsetsSchema &
  HasAutoCornerRadiusSchema &
  HasCornerRadiusSchema &
  HasStitchedCornersSchema &
  HasStitchedSidesSchema &
  HasEntryComponentSchema &
  HasExitComponentSchema &
  HasStitchDirectionSchema

export type PocketBottomStitchLineOwnSchema = HasOffsetsSchema &
  HasStitchDirectionSchema &
  HasEntryComponentSchema &
  HasExitComponentSchema

/**
 * Stitches the outer boundary of a component or hole.
 * Sides and corners can be enabled independently.
 */
export type ComponentBoundsStitchLineSchema = HasTypeSchema<'component-bounds-stitch-line'> &
  HasIdSchema &
  HasNameSchema &
  HasTargetReferenceSchema<ComponentBoundsStitchLineTargetSchema> &
  ComponentBoundsStitchLineOwnSchema

/**
 * Stitches the pocket bottom of one T-pocket: the closed edge opposite its opening.
 * Uses T-pocket geometry instead of the selectable sides and corners of a bounds stitch line.
 */
export type TPocketStitchLineSchema = HasTypeSchema<'t-pocket-stitch-line'> &
  HasIdSchema &
  HasNameSchema &
  HasTargetReferenceSchema<ComponentReferenceSchema> &
  PocketBottomStitchLineOwnSchema

/**
 * Stitches the pocket bottom of every T-pocket in the cluster belonging to the targeted component face.
 * The face is required because the same component may host cluster layouts on both faces.
 */
export type PocketClusterStitchLineSchema = HasTypeSchema<'pocket-cluster-stitch-line'> &
  HasIdSchema &
  HasNameSchema &
  HasTargetReferenceSchema<ComponentFaceReferenceSchema> &
  PocketBottomStitchLineOwnSchema
