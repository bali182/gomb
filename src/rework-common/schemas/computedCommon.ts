import type BigNumber from 'bignumber.js'
import type { ComputedComponentFaceSchema } from './computedComponents'
import type { ComputedPocketItemSchema } from './computedPocketItems'
import type { CornerRadiusSchema, LineSchema, PathSchema, PointSchema, RectSchema } from './geometry'
import type { LayoutCalculationDataSchema } from './layoutCalculator'
import type { StitchCornerSchema, StitchSideSchema } from './stitching'

export type HasComponentReferenceSchema = {
  componentId: string
}

export type HasHoleReferenceSchema = {
  holeId: string
}

export type HasPocketItemReferenceSchema = {
  pocketItemId: string
}

export type HasStitchLineReferenceSchema = {
  stitchLineId: string
}

export type HasPathSchema = {
  path: PathSchema
}

export type HasHighlightPathSchema = {
  highlightPath: PathSchema
}

export type HasOpeningPathSchema = {
  openingPath: PathSchema
}

export type HasBoundingRectSchema = {
  boundingRect: RectSchema
}

export type HasLayoutBoundingRectSchema = {
  layoutBoundingRect: RectSchema
}

export type HasComputedCornerRadiusSchema = {
  cornerRadius: CornerRadiusSchema
}

export type HasComputedLayoutGapSchema = {
  computedLayoutGap: BigNumber
}

export type HasComputedPocketStepSchema = {
  computedPocketStep: BigNumber
}

export type HasComputedFrontFaceSchema = {
  front: ComputedComponentFaceSchema
}

export type HasComputedBackFaceSchema = {
  back?: ComputedComponentFaceSchema
}

export type HasComputedPocketItemSchema = {
  items: ComputedPocketItemSchema[]
}

export type HasCenterPointSchema = {
  center: PointSchema
}

export type HasRotationSchema = {
  rotation: number
}

export type HasLineSchema = {
  line: LineSchema
}

export type HasStartPointSchema = {
  start: PointSchema
}

export type HasEndPointSchema = {
  end: PointSchema
}

export type HasStitchSideSchema = {
  side: StitchSideSchema
}

export type HasStitchCornerSchema = {
  corner: StitchCornerSchema
}

export type HasStitchCornerRadiusSchema = {
  radius: BigNumber
}

export type HasLayoutDataSchema = {
  layoutData?: LayoutCalculationDataSchema
}
