export type AnchorSchema = 'start' | 'middle' | 'end'

export type OrientationSchema = 'portrait' | 'landscape'

export type FlipAxisSchema = 'horizontal' | 'vertical'

export type HasTypeSchema<T extends string> = {
  type: T
}

export type HasIdSchema<Id extends string = string> = {
  id: Id
}

export type HasNameSchema = {
  name: string
}

export type HasVersionSchema = {
  $version: number
}

export type HasIdentitySchema = HasIdSchema & HasNameSchema

export type HasColorSchema = {
  color?: string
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

export type HasSizeSchema = {
  width: number
  height: number
}

export type HasAutoDimensionsSchema = HasSizeSchema & {
  autoWidth: boolean
  autoHeight: boolean
}

export type HasComponentReferenceSchema = {
  componentId: string
}

export type HasStitchLineReferenceSchema = {
  stitchLineId: string
}

export type HasComponentTargetSchema = {
  targetType: 'component'
  targetId: string
}

export type HasHoleTargetSchema = {
  targetType: 'hole'
  targetId: string
}

export type HasTargetSchema = HasComponentTargetSchema | HasHoleTargetSchema

export type HasXYOffsetSchema = {
  xOffset: number
  yOffset: number
}

export type HasStretchSchema = {
  topStretch: number
  rightStretch: number
  bottomStretch: number
  leftStretch: number
}

export type HasOffAxisAnchor = {
  offAxisAnchor: AnchorSchema
}

export type HasAnchorsSchema = {
  xAnchor: AnchorSchema
  yAnchor: AnchorSchema
}
