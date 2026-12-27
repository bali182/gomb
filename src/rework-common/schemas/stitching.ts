import type {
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
  HasTargetReferenceSchema,
  HasTypeSchema,
} from './common'

export type StitchDirectionSchema = 'start-to-end' | 'end-to-start'
export type StitchSideSchema = 'top' | 'right' | 'bottom' | 'left'
export type StitchCornerSchema = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'

/** Are we stitching the given side? */
export type HasStitchedSidesSchema = {
  top: boolean
  right: boolean
  bottom: boolean
  left: boolean
}

/** Are we stitching the given corner (which may or may not have a radius)? */
export type HasStitchedCornersSchema = {
  topLeftCorner: boolean
  topRightCorner: boolean
  bottomRightCorner: boolean
  bottomLeftCorner: boolean
}

/** Are we stitching in the cannonical direction or the opposite? */
export type HasStitchDirectionSchema = {
  stitchDirection: StitchDirectionSchema
}

export type HasStitchLineVisualsReferenceSchema = {
  visualsId: string
}

export type ComponentBoundsStitchLineOwnSchema = HasOffsetsSchema &
  HasCornerRadiusSchema &
  HasAutoCornerRadiusSchema &
  HasStitchedCornersSchema &
  HasStitchedSidesSchema &
  HasEntryComponentSchema &
  HasExitComponentSchema &
  HasStitchDirectionSchema &
  HasStitchLineVisualsReferenceSchema

export type PocketBottomStitchLineOwnSchema = HasOffsetsSchema &
  HasStitchDirectionSchema &
  HasEntryComponentSchema &
  HasExitComponentSchema &
  HasStitchLineVisualsReferenceSchema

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

export type StitchLineSchema = ComponentBoundsStitchLineSchema | TPocketStitchLineSchema | PocketClusterStitchLineSchema
