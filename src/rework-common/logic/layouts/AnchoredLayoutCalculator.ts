import BigNumber from 'bignumber.js'

import { POSITION_EPSILON } from '../../constants/layout'
import { defaultAnchoredPlacement } from '../../defaultStates'
import type { AnchorSchema } from '../../schemas/common'
import type { RectSchema } from '../../schemas/geometry'
import type { AnchoredLayoutCalculationDataSchema } from '../../schemas/layoutCalculator'
import type { AnchoredLayoutSchema } from '../../schemas/layouts'
import type { AnchoredPlacementSchema, ComponentPlacementSchema } from '../../schemas/placements'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { LayoutCalculator } from './LayoutCalculator'

export class AnchoredLayoutCalculator extends LayoutCalculator<
  AnchoredLayoutSchema,
  AnchoredLayoutCalculationDataSchema
> {
  protected calculateData(_ownerBounds: RectSchema): AnchoredLayoutCalculationDataSchema {
    return { type: this.layout.type }
  }

  protected calculateAssignedRects(
    ownerBounds: RectSchema,
    _data: AnchoredLayoutCalculationDataSchema,
  ): Record<string, RectSchema> {
    const assigned: Record<string, RectSchema> = {}

    for (const child of this.children) {
      if (!narrowers.is.panel(child) && !narrowers.is.hole(child)) {
        throw new Error(`Unsupported child component type: ${child.type}`)
      }
      const placement = isDefined(child.placement) ? this.getPlacement(child.placement) : defaultAnchoredPlacement
      assigned[child.id] = this.calculateAnchoredRect(placement, child, ownerBounds)
    }

    return assigned
  }

  protected calculateComputedRects(
    _ownerBounds: RectSchema,
    _data: AnchoredLayoutCalculationDataSchema,
    assigned: Record<string, RectSchema>,
  ): Record<string, RectSchema> {
    const computed: Record<string, RectSchema> = {}
    for (const child of this.children) {
      if (!narrowers.is.panel(child) && !narrowers.is.hole(child)) {
        throw new Error(`Unsupported child component type: ${child.type}`)
      }
      computed[child.id] = this.applyStretch(child, assigned[child.id])
    }
    return computed
  }

  private getPlacement(placement: ComponentPlacementSchema): Required<AnchoredPlacementSchema> {
    return {
      ...defaultAnchoredPlacement,
      ...narrowers.assert.anchoredPlacement(placement),
    }
  }

  private calculateAnchoredRect(
    placement: Required<AnchoredPlacementSchema>,
    child: { width: number; height: number; autoWidth: boolean; autoHeight: boolean },
    ownerBounds: RectSchema,
  ): RectSchema {
    const width = BigNumber.maximum(child.autoWidth ? ownerBounds.width : child.width, POSITION_EPSILON)
    const height = BigNumber.maximum(child.autoHeight ? ownerBounds.height : child.height, POSITION_EPSILON)

    return {
      x: AnchoredLayoutCalculator.getAnchoredAxisStart(
        ownerBounds.x,
        ownerBounds.width,
        width,
        placement.xAnchor,
        placement.xOffset,
      ),
      y: AnchoredLayoutCalculator.getAnchoredAxisStart(
        ownerBounds.y,
        ownerBounds.height,
        height,
        placement.yAnchor,
        placement.yOffset,
      ),
      width,
      height,
    }
  }

  private static getAnchoredAxisStart(
    ownerStart: BigNumber,
    ownerLength: BigNumber,
    elementLength: BigNumber,
    anchor: AnchorSchema,
    offset: number,
  ): BigNumber {
    switch (anchor) {
      case 'start':
        return ownerStart.plus(offset)
      case 'middle':
        return ownerStart.plus(ownerLength.dividedBy(2)).plus(offset).minus(elementLength.dividedBy(2))
      case 'end':
        return ownerStart.plus(ownerLength).minus(offset).minus(elementLength)
    }
  }
}
