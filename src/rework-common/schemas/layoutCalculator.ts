import { HasTypeSchema } from './common'
import { ComponentSchema } from './components'
import { HasComputedLayoutGapSchema, HasComputedPocketStepSchema } from './computedCommon'
import { RectSchema } from './geometry'
import { HoleSchema } from './hole'
import {
  AnchoredLayoutSchema,
  HorizontalLayoutSchema,
  PocketClusterLayoutSchema,
  VerticalLayoutSchema,
} from './layouts'

export type HorizontalLayoutCalculationDataSchema = HasTypeSchema<HorizontalLayoutSchema['type']> &
  HasComputedLayoutGapSchema

export type VerticalLayoutCalculationDataSchema = HasTypeSchema<VerticalLayoutSchema['type']> &
  HasComputedLayoutGapSchema

export type AnchoredLayoutCalculationDataSchema = HasTypeSchema<AnchoredLayoutSchema['type']>

export type PocketClusterCalculationDataSchema = HasTypeSchema<PocketClusterLayoutSchema['type']> &
  HasComputedPocketStepSchema

export type LayoutCalculationDataSchema =
  | HorizontalLayoutCalculationDataSchema
  | VerticalLayoutCalculationDataSchema
  | AnchoredLayoutCalculationDataSchema
  | PocketClusterCalculationDataSchema

export type LayoutCalculationResultSchema<Data extends LayoutCalculationDataSchema = LayoutCalculationDataSchema> = {
  /** Layout rectangles assigned to the direct children, keyed by child ID, before their stretch. */
  assigned: Record<string, RectSchema>
  /** Child bounding rectangles after their stretch, keyed by child ID. */
  computed: Record<string, RectSchema>
  /** Layout-specific calculation data. Its `type` identifies the layout that produced it. */
  data: Data
}

export type LayoutCalculatorSchema<Data extends LayoutCalculationDataSchema = LayoutCalculationDataSchema> = {
  calculate(ownerBounds: RectSchema): LayoutCalculationResultSchema<Data>
}

export type LayoutableSchema = ComponentSchema | HoleSchema
