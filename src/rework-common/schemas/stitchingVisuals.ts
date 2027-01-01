import { HasIdSchema, HasNameSchema, HasTypeSchema } from './common'

export type StitchLineColorsSchema = {
  stitchHoleColor: string
  stitchLineColor: string
  threadColor: string
}

export type StitchLineGeometrySchema = {
  stitchMargin: number
  stitchHoleDistance: number
}

export type StitchLineAppearanceSchema = {
  stitchLineThickness: number
  threadThickness: number
}

export type SlantedStitchLineStyleSchema = HasTypeSchema<'slanted'> & {
  stitchHoleLength: number
  stitchHoleThickness: number
}

export type StitchLineStyleSchema = SlantedStitchLineStyleSchema // TODO Round and Diamond.

export type HasStitchLineColorsSchema = {
  colors: StitchLineColorsSchema
}

export type HasStitchLineGeometrySchema = {
  geometry: StitchLineGeometrySchema
}

export type HasStitchLineAppearanceSchema = {
  appearance: StitchLineAppearanceSchema
}

export type HasStitchLineStyleSchema = {
  style: StitchLineStyleSchema
}

export type StitchLineVisualsSchema = HasIdSchema &
  HasNameSchema &
  HasTypeSchema<'stitch-line-visuals'> &
  HasStitchLineColorsSchema &
  HasStitchLineGeometrySchema &
  HasStitchLineAppearanceSchema &
  HasStitchLineStyleSchema
