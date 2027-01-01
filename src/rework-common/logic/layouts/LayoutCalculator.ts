import type { HasStretchSchema } from '../../schemas/common'
import type { RectSchema } from '../../schemas/geometry'
import type {
  LayoutableSchema,
  LayoutCalculationDataSchema,
  LayoutCalculationResultSchema,
  LayoutCalculatorSchema,
} from '../../schemas/layoutCalculator'
import type { ComponentLayoutSchema } from '../../schemas/layouts'
import { clamp } from '../../utils/clamp'
import { partialLimits } from '../limits'

export abstract class LayoutCalculator<
  Layout extends ComponentLayoutSchema,
  Data extends LayoutCalculationDataSchema,
> implements LayoutCalculatorSchema<Data> {
  constructor(
    protected readonly layout: Layout,
    protected readonly children: readonly LayoutableSchema[],
  ) {}

  /**
   * Calculates the extra data this layout carries. Will be present in the result and throughout the calculation.
   */
  protected abstract calculateData(ownerBounds: RectSchema): Data

  /**
   * Calculates the dimensions this layout would assing to the given children. Stretch can transform this further.
   */
  protected abstract calculateAssignedRects(ownerBounds: RectSchema, data: Data): Record<string, RectSchema>

  /**
   * Calculates the final child rectangles from the assigned rectangles. Stretch is applied here where the layout allows it.
   */
  protected abstract calculateComputedRects(
    ownerBounds: RectSchema,
    data: Data,
    assigned: Record<string, RectSchema>,
  ): Record<string, RectSchema>

  calculate(ownerBounds: RectSchema): LayoutCalculationResultSchema<Data> {
    const data = this.calculateData(ownerBounds)
    const assigned = this.calculateAssignedRects(ownerBounds, data)
    const computed = this.calculateComputedRects(ownerBounds, data, assigned)

    return { assigned, computed, data }
  }

  protected applyStretch(stretch: HasStretchSchema, assignedRect: RectSchema): RectSchema {
    const limits = partialLimits.stretch(stretch, assignedRect)
    const leftStretch = clamp(stretch.leftStretch, limits.leftStretch.min?.value)
    const rightStretch = clamp(stretch.rightStretch, limits.rightStretch.min?.value)
    const topStretch = clamp(stretch.topStretch, limits.topStretch.min?.value)
    const bottomStretch = clamp(stretch.bottomStretch, limits.bottomStretch.min?.value)

    return {
      x: assignedRect.x.minus(leftStretch),
      y: assignedRect.y.minus(topStretch),
      width: assignedRect.width.plus(leftStretch).plus(rightStretch),
      height: assignedRect.height.plus(topStretch).plus(bottomStretch),
    }
  }
}
