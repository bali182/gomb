import type BigNumber from 'bignumber.js'

import { defaultVerticalPlacement } from '../../defaultStates'
import type { AnchorSchema } from '../../schemas/common'
import type { PanelSchema } from '../../schemas/components'
import type { RectSchema } from '../../schemas/geometry'
import type { VerticalLayoutCalculationDataSchema } from '../../schemas/layoutCalculator'
import type { VerticalLayoutSchema } from '../../schemas/layouts'
import type { VerticalPlacementSchema } from '../../schemas/placements'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { LinearLayoutCalculator } from './LinearLayoutCalculator'

export class VerticalLayoutCalculator extends LinearLayoutCalculator<
  VerticalLayoutSchema,
  VerticalLayoutCalculationDataSchema
> {
  protected calculateData(ownerBounds: RectSchema): VerticalLayoutCalculationDataSchema {
    return {
      type: this.layout.type,
      computedLayoutGap: this.calculateLayoutGap(ownerBounds),
    }
  }

  protected getOwnerMainStart(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.y
  }

  protected getOwnerMainSize(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.height
  }

  protected getOwnerCrossStart(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.x
  }

  protected getOwnerCrossSize(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.width
  }

  protected getChildMainSize(child: PanelSchema): number {
    return child.height
  }

  protected getChildCrossSize(child: PanelSchema): number {
    return child.width
  }

  protected isChildMainAuto(child: PanelSchema): boolean {
    return child.autoHeight
  }

  protected isChildCrossAuto(child: PanelSchema): boolean {
    return child.autoWidth
  }

  protected getCrossAxisAnchor(child: PanelSchema): AnchorSchema {
    return this.getPlacement(child).anchor
  }

  protected createChildRect(
    mainStart: BigNumber,
    crossStart: BigNumber,
    mainSize: BigNumber,
    crossSize: BigNumber,
  ): RectSchema {
    return {
      x: crossStart,
      y: mainStart,
      width: crossSize,
      height: mainSize,
    }
  }

  private getPlacement(child: PanelSchema): Required<VerticalPlacementSchema> {
    if (!isDefined(child.placement)) {
      return defaultVerticalPlacement
    }
    return {
      ...defaultVerticalPlacement,
      ...narrowers.assert.verticalPlacement(child.placement),
    }
  }
}
