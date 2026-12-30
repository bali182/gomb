import { ComponentSchema, PocketSchema } from './components'
import { RectSchema } from './geometry'
import { PocketClusterCalculationDataSchema } from './layoutCalculator'
import { PocketClusterLayoutSchema } from './layouts'
import { OpenPathSchema } from './paths'
import { PocketOpeningSchema } from './pocketOpenings'

export type PocketOpeningCalculatorOutputSchema = {
  path: OpenPathSchema
}

export type PocketOpeningCalculatorInputSchema<T extends PocketSchema, O extends PocketOpeningSchema> = {
  pocketBoundingRect: RectSchema
  pocket: T
  parent: ComponentSchema
  opening: O
  layout: PocketClusterLayoutSchema
  layoutData: PocketClusterCalculationDataSchema
}

export type PocketOpeningCalculatorSchema = {
  calculate(): PocketOpeningCalculatorOutputSchema
}
