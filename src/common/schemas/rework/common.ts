import { ComponentLayoutSchema } from './layouts'
import { ComponentPlacementSchema } from './placements'

export type AnchorSchema = 'start' | 'middle' | 'end'
export type PocketOrientationSchema = 'up' | 'down' | 'left' | 'right'

export type StitchDirectionSchema = 'start-to-end' | 'end-to-start'
export type StitchSideSchema = 'top' | 'right' | 'bottom' | 'left'
export type StitchCornerSchema = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'

export type FaceNameSchema = 'front' | 'back'

export type HasTypeSchema<T extends string> = {
  type: T
}

export type HasIdSchema<Id extends string = string> = {
  id: Id
}

export type HasNameSchema = {
  name: string
}

export type HasColorSchema = {
  color?: string
}

export type HasChildrenSchema = {
  children: string[]
}

export type HasMaterialSchema = {
  material: boolean
}

export type HasGapSchema = {
  gap: number
  autoGap: number
}

export type HasAnchorSchema = {
  anchor: AnchorSchema
}

export type HasPocketStepSchema = {
  pocketStep: number
}

export type HasPocketOrientationSchema = {
  pocketOrientation: PocketOrientationSchema
}

export type HasXYOffsetSchema = {
  xOffset: number
  yOffset: number
}

export type HasAnchorsSchema = {
  xAnchor: AnchorSchema
  yAnchor: AnchorSchema
}

export type HasCornerRadiusSchema = {
  topLeftRadius: number
  topRightRadius: number
  bottomLeftRadius: number
  bottomRightRadius: number
}

export type HasAutoCornerRadiusSchema = {
  autoCornerRadius: boolean
}

export type HasStretchSchema = {
  topStretch: number
  rightStretch: number
  bottomStretch: number
  leftStretch: number
}

export type HasSizeSchema = {
  width: number
  height: number
}

export type HasAutoSizeSchema = HasSizeSchema & {
  autoWidth: boolean
  autoHeight: boolean
}

export type HasPocketOpeningSchema = {
  openingId: string
}

export type HasPocketItemSchema = {
  /** Ordered references to independent pocket items. */
  itemIds: string[]
  /** Signed offset from the pocket center across the opening direction, in mm. */
  itemCrossAxisOffset: number
  /** Offset from the closed pocket edge toward the opening, in mm (min 0). */
  itemOpeningOffset: number
}

export type HasComponentLayoutSchema = {
  layout: ComponentLayoutSchema
}

export type HasComponentPlacementSchema = {
  placement?: ComponentPlacementSchema
}

export type HasFaceReferenceSchema = {
  face: FaceNameSchema
}

export type HasOffsetsSchema = {
  startOffset: number
  endOffset: number
}

// Are we stitching the given side?
export type HasStitchedSidesSchema = {
  top: boolean
  right: boolean
  bottom: boolean
  left: boolean
}

// Are we stitching the given corner (which may or may not have a radius)?
export type HasStitchedCornersSchema = {
  topLeftCorner: boolean
  topRightCorner: boolean
  bottomRightCorner: boolean
  bottomLeftCorner: boolean
}

export type HasStitchDirectionSchema = {
  stitchDirection: StitchDirectionSchema
}

/** A typed reference to a component. */
export type ComponentReferenceSchema = HasTypeSchema<'component'> & HasIdSchema

/** A typed reference to a hole. */
export type HoleReferenceSchema = HasTypeSchema<'hole'> & HasIdSchema

/**
 * Identifies one face of a component. Cluster stitch lines use this to select the face whose
 * PocketClusterLayout owns the target T-pockets.
 */
export type ComponentFaceReferenceSchema = HasTypeSchema<'component-face'> & HasIdSchema & HasFaceReferenceSchema

export type TargetReferenceSchema = ComponentReferenceSchema | HoleReferenceSchema | ComponentFaceReferenceSchema

export type ComponentBoundsStitchLineTargetSchema = ComponentReferenceSchema | HoleReferenceSchema

export type HasTargetReferenceSchema<T extends TargetReferenceSchema = TargetReferenceSchema> = {
  target: T
}

/**
 * The component and face where the needle enters.
 * When `id` is omitted, each generated route uses its implicit entry component with this face.
 */
export type EntryTargetSchema = HasTypeSchema<'component'> & Partial<HasIdSchema> & HasFaceReferenceSchema

export type HasEntryComponentSchema = {
  entry: EntryTargetSchema
}

/**
 * Last physical component pierced, including that component.
 * Omitted means the computed default exit.
 */
export type HasExitComponentSchema = {
  exit?: ComponentReferenceSchema
}
