import type BigNumber from 'bignumber.js'

import { defaultHorizontalPlacement } from '../../defaultStates'
import type { AnchorSchema } from '../../schemas/common'
import type { PanelSchema } from '../../schemas/components'
import type { RectSchema } from '../../schemas/geometry'
import type { HorizontalLayoutCalculationDataSchema } from '../../schemas/layoutCalculator'
import type { HorizontalLayoutSchema } from '../../schemas/layouts'
import type { HorizontalPlacementSchema } from '../../schemas/placements'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { LinearLayoutCalculator } from './LinearLayoutCalculator'

export class HorizontalLayoutCalculator extends LinearLayoutCalculator<
  HorizontalLayoutSchema,
  HorizontalLayoutCalculationDataSchema
> {
  protected calculateData(ownerBounds: RectSchema): HorizontalLayoutCalculationDataSchema {
    return {
      type: this.layout.type,
      computedLayoutGap: this.calculateLayoutGap(ownerBounds),
    }
  }

  protected getOwnerMainStart(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.x
  }

  protected getOwnerMainSize(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.width
  }

  protected getOwnerCrossStart(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.y
  }

  protected getOwnerCrossSize(ownerBounds: RectSchema): BigNumber {
    return ownerBounds.height
  }

  protected getChildMainSize(child: PanelSchema): number {
    return child.width
  }

  protected getChildCrossSize(child: PanelSchema): number {
    return child.height
  }

  protected isChildMainAuto(child: PanelSchema): boolean {
    return child.autoWidth
  }

  protected isChildCrossAuto(child: PanelSchema): boolean {
    return child.autoHeight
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
      x: mainStart,
      y: crossStart,
      width: mainSize,
      height: crossSize,
    }
  }

  private getPlacement(child: PanelSchema): Required<HorizontalPlacementSchema> {
    if (!isDefined(child.placement)) {
      return defaultHorizontalPlacement
    }
    return {
      ...defaultHorizontalPlacement,
      ...narrowers.assert.horizontalPlacement(child.placement),
    }
  }
}
