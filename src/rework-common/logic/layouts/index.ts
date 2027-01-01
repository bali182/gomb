import type { LayoutableSchema, LayoutCalculatorSchema } from '../../schemas/layoutCalculator'
import type { ComponentLayoutSchema } from '../../schemas/layouts'
import { AnchoredLayoutCalculator } from './AnchoredLayoutCalculator'
import { HorizontalLayoutCalculator } from './HorizontalLayoutCalculator'
import { PocketClusterLayoutCalculator } from './PocketClusterLayoutCalculator'
import { VerticalLayoutCalculator } from './VerticalLayoutCalculator'

export const createLayoutCalculator = (
  layout: ComponentLayoutSchema,
  children: readonly LayoutableSchema[],
): LayoutCalculatorSchema => {
  switch (layout.type) {
    case 'horizontal-layout':
      return new HorizontalLayoutCalculator(layout, children)
    case 'vertical-layout':
      return new VerticalLayoutCalculator(layout, children)
    case 'anchored-layout':
      return new AnchoredLayoutCalculator(layout, children)
    case 'pocket-cluster-layout':
      return new PocketClusterLayoutCalculator(layout, children)
  }
}
