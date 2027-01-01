import type { HasIdSchema, HasNameSchema, HasTypeSchema } from './common'

export type PocketOpeningSideSchema = 'start' | 'end'

export type StraightPocketOpeningSchema = HasTypeSchema<'straight'> & HasIdSchema & HasNameSchema

export type RecessedPocketOpeningGeometrySchema = {
  /** Distance inward from either opening edge, in mm. */
  recessOuterInset: number
  /** Distance outward from the opening center, in mm. */
  recessInnerOffset: number
  recessDepth: number
}

export type RecessedPocketOpeningCornerRadiusSchema = {
  recessOuterRadius: number
  recessInnerRadius: number
}

export type RecessedPocketOpeningOwnSchema = RecessedPocketOpeningGeometrySchema &
  RecessedPocketOpeningCornerRadiusSchema

export type RecessedPocketOpeningSchema = HasTypeSchema<'recessed'> &
  HasIdSchema &
  HasNameSchema &
  RecessedPocketOpeningOwnSchema

export type SlantedPocketOpeningOwnSchema = {
  /** Inward displacement of the selected opening endpoint, in mm. */
  slantOffset: number
  /** Endpoint in the opening's traversal direction, rotating with the cluster. */
  slantSide: PocketOpeningSideSchema
}

export type SlantedPocketOpeningSchema = HasTypeSchema<'slanted'> &
  HasIdSchema &
  HasNameSchema &
  SlantedPocketOpeningOwnSchema

export type OpticalIllusionPocketOpeningGeometrySchema = {
  illusionSide: PocketOpeningSideSchema
  illusionStartInset: number
  illusionEndInset: number
}

export type OpticalIllusionPocketOpeningCornerRadiusSchema = {
  illusionLeadingRadius: number
  illusionTrailingRadius: number
}

export type OpticalIllusionPocketOpeningOwnSchema = OpticalIllusionPocketOpeningGeometrySchema &
  OpticalIllusionPocketOpeningCornerRadiusSchema

export type OpticalIllusionPocketOpeningSchema = HasTypeSchema<'optical-illusion'> &
  HasIdSchema &
  HasNameSchema &
  OpticalIllusionPocketOpeningOwnSchema

export type PocketOpeningSchema =
  | StraightPocketOpeningSchema
  | RecessedPocketOpeningSchema
  | SlantedPocketOpeningSchema
  | OpticalIllusionPocketOpeningSchema
