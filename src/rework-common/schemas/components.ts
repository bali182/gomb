import {
  HasAutoSizeSchema,
  HasComponentPlacementSchema,
  HasCornerRadiusSchema,
  HasIdSchema,
  HasMaterialSchema,
  HasNameSchema,
  HasPocketItemSchema,
  HasPocketOpeningSchema,
  HasSizeSchema,
  HasStretchSchema,
  HasTypeSchema,
} from './common'
import { HasBackFaceSchema, HasFrontFaceSchema } from './face'

export type HasTPocketTabWidthSchema = {
  tPocketTabWidth: number
}

export type HasTPocketTaperSchema = {
  tPocketTaper: number
}

export type PanelSchema = HasTypeSchema<'panel'> &
  HasIdSchema &
  HasNameSchema &
  HasFrontFaceSchema &
  HasBackFaceSchema &
  HasCornerRadiusSchema &
  HasComponentPlacementSchema &
  HasSizeSchema &
  HasAutoSizeSchema &
  HasStretchSchema &
  HasMaterialSchema

export type FrontPocketSchema = HasTypeSchema<'front-pocket'> &
  HasIdSchema &
  HasNameSchema &
  HasFrontFaceSchema &
  HasBackFaceSchema &
  HasCornerRadiusSchema &
  HasPocketOpeningSchema &
  HasPocketItemSchema

export type TPocketSchema = HasTypeSchema<'t-pocket'> &
  HasIdSchema &
  HasNameSchema &
  // Does not support children. For compatibilitys sake the face pattern is kept here as well,
  // but children are currently not supported, will not be rendered, and will be immediately
  // removed if a t-pocket model is loaded with children.
  HasFrontFaceSchema &
  HasBackFaceSchema &
  HasPocketOpeningSchema &
  HasPocketItemSchema &
  HasTPocketTabWidthSchema &
  HasTPocketTaperSchema

export type ComponentSchema = PanelSchema | FrontPocketSchema | TPocketSchema

export type PocketSchema = FrontPocketSchema | TPocketSchema
