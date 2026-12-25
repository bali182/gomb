import {
  HasAutoSizeSchema,
  HasChildrenSchema,
  HasCornerRadiusSchema,
  HasIdSchema,
  HasNameSchema,
  HasPocketItemSchema,
  HasPocketOpeningSchema,
  HasStretchSchema,
  HasTypeSchema,
} from './common'
import { ComponentLayoutSchema } from './layouts'
import { ComponentPlacementSchema } from './placements'

export type HasComponentLayoutSchema = {
  layout: ComponentLayoutSchema
}

export type HasComponentPlacementSchema = {
  placement?: ComponentPlacementSchema
}

export type HasTPocketTabWidthSchema = {
  tPocketTabWidth: number
}

export type HasTPocketTaperSchema = {
  tPocketTaper: number
}

export type HasMaterialSchema = {
  material: boolean
}

export type PanelSchema = HasTypeSchema<'panel'> &
  HasIdSchema &
  HasNameSchema &
  HasChildrenSchema &
  HasCornerRadiusSchema &
  HasComponentLayoutSchema &
  HasComponentPlacementSchema &
  HasAutoSizeSchema &
  HasStretchSchema &
  HasMaterialSchema

export type FrontPocketSchema = HasTypeSchema<'front-pocket'> &
  HasIdSchema &
  HasNameSchema &
  HasChildrenSchema &
  HasCornerRadiusSchema &
  HasComponentLayoutSchema &
  HasPocketOpeningSchema &
  HasPocketItemSchema

export type TPocketSchema = HasTypeSchema<'t-pocket'> &
  HasIdSchema &
  HasNameSchema &
  HasPocketOpeningSchema &
  HasPocketItemSchema &
  HasTPocketTabWidthSchema &
  HasTPocketTaperSchema

export type LayoutOwnerComponentSchema = PanelSchema | FrontPocketSchema
