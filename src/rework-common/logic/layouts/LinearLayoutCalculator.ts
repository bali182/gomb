import BigNumber from 'bignumber.js'

import { POSITION_EPSILON, ZERO } from '../../constants/layout'
import type { AnchorSchema } from '../../schemas/common'
import type { PanelSchema } from '../../schemas/components'
import type { RectSchema } from '../../schemas/geometry'
import type {
  HorizontalLayoutCalculationDataSchema,
  VerticalLayoutCalculationDataSchema,
} from '../../schemas/layoutCalculator'
import type { HorizontalLayoutSchema, VerticalLayoutSchema } from '../../schemas/layouts'
import { clamp } from '../../utils/clamp'
import { narrowers } from '../../utils/narrowers'
import { LayoutCalculator } from './LayoutCalculator'

export abstract class LinearLayoutCalculator<
  Layout extends HorizontalLayoutSchema | VerticalLayoutSchema,
  Data extends HorizontalLayoutCalculationDataSchema | VerticalLayoutCalculationDataSchema,
> extends LayoutCalculator<Layout, Data> {
  protected abstract getOwnerMainStart(ownerBounds: RectSchema): BigNumber

  protected abstract getOwnerMainSize(ownerBounds: RectSchema): BigNumber

  protected abstract getOwnerCrossStart(ownerBounds: RectSchema): BigNumber

  protected abstract getOwnerCrossSize(ownerBounds: RectSchema): BigNumber

  protected abstract getChildMainSize(child: PanelSchema): number

  protected abstract getChildCrossSize(child: PanelSchema): number

  protected abstract isChildMainAuto(child: PanelSchema): boolean

  protected abstract isChildCrossAuto(child: PanelSchema): boolean

  protected abstract getCrossAxisAnchor(child: PanelSchema): AnchorSchema

  protected abstract createChildRect(
    mainStart: BigNumber,
    crossStart: BigNumber,
    mainSize: BigNumber,
    crossSize: BigNumber,
  ): RectSchema

  protected calculateLayoutGap(ownerBounds: RectSchema): BigNumber {
    if (!this.layout.autoGap) {
      return new BigNumber(this.layout.gap)
    }

    const children = this.getPanels()
    const ownerMainSize = this.getOwnerMainSize(ownerBounds)

    const fixedComponentSpace = children.reduce((sum, child) => {
      if (this.isChildMainAuto(child)) {
        return sum
      }
      return sum.plus(clamp(this.getChildMainSize(child), ZERO))
    }, ZERO)

    const autoSizeCount = new BigNumber(children.filter((child) => this.isChildMainAuto(child)).length).plus(
      BigNumber.maximum(new BigNumber(children.length).minus(1), ZERO),
    )

    return autoSizeCount.isZero()
      ? ZERO
      : BigNumber.maximum(ownerMainSize.minus(fixedComponentSpace), ZERO).dividedBy(autoSizeCount)
  }

  protected calculateAssignedRects(ownerBounds: RectSchema, data: Data): Record<string, RectSchema> {
    const children = this.getPanels()
    const parentMainSize = this.getOwnerMainSize(ownerBounds)
    const gapSpace = BigNumber.maximum(new BigNumber(children.length).minus(1), ZERO).times(data.computedLayoutGap)
    const sizesById: Record<string, BigNumber> = {}

    for (const child of children) {
      if (this.isChildMainAuto(child)) {
        continue
      }
      sizesById[child.id] = clamp(this.getChildMainSize(child), POSITION_EPSILON)
    }

    const fixedComponentSpace = Object.values(sizesById).reduce((sum, componentSize) => sum.plus(componentSize), ZERO)
    const autoChildren = children.filter((child) => this.isChildMainAuto(child))
    const availableAutoSpace = BigNumber.maximum(parentMainSize.minus(gapSpace).minus(fixedComponentSpace), ZERO)
    const autoComponentSize =
      autoChildren.length === 0
        ? ZERO
        : BigNumber.maximum(availableAutoSpace.dividedBy(new BigNumber(autoChildren.length)), POSITION_EPSILON)
    let remainingAutoSpace = availableAutoSpace

    for (const [index, child] of autoChildren.entries()) {
      const size =
        index === autoChildren.length - 1 ? BigNumber.maximum(remainingAutoSpace, POSITION_EPSILON) : autoComponentSize
      sizesById[child.id] = size
      remainingAutoSpace = remainingAutoSpace.minus(size)
    }

    const contentSize = children.reduce((sum, child) => sum.plus(sizesById[child.id]), ZERO)
    let nextMain = this.getAlignedStart(
      this.layout.anchor,
      this.getOwnerMainStart(ownerBounds),
      parentMainSize,
      contentSize.plus(gapSpace),
    )
    const parentCrossStart = this.getOwnerCrossStart(ownerBounds)
    const parentCrossSize = this.getOwnerCrossSize(ownerBounds)
    const assigned: Record<string, RectSchema> = {}

    for (const child of children) {
      const mainSize = sizesById[child.id]
      const crossSize = this.isChildCrossAuto(child)
        ? BigNumber.maximum(parentCrossSize, POSITION_EPSILON)
        : clamp(this.getChildCrossSize(child), POSITION_EPSILON)
      const crossStart = this.getAlignedStart(
        this.getCrossAxisAnchor(child),
        parentCrossStart,
        parentCrossSize,
        crossSize,
      )

      assigned[child.id] = this.createChildRect(nextMain, crossStart, mainSize, crossSize)
      nextMain = nextMain.plus(mainSize).plus(data.computedLayoutGap)
    }

    return assigned
  }

  protected calculateComputedRects(
    _ownerBounds: RectSchema,
    _data: Data,
    assigned: Record<string, RectSchema>,
  ): Record<string, RectSchema> {
    const computed: Record<string, RectSchema> = {}
    for (const child of this.getPanels()) {
      computed[child.id] = this.applyStretch(child, assigned[child.id])
    }
    return computed
  }

  private getPanels(): PanelSchema[] {
    const panels: PanelSchema[] = []
    for (const child of this.children) {
      if (!narrowers.is.panel(child)) {
        throw new Error(`Unsupported child component type: ${child.type}`)
      }
      panels.push(child)
    }
    return panels
  }

  private getAlignedStart(
    anchor: AnchorSchema,
    parentStart: BigNumber,
    parentSize: BigNumber,
    contentSize: BigNumber,
  ): BigNumber {
    const remainingSpace = parentSize.minus(contentSize)
    switch (anchor) {
      case 'start':
        return parentStart
      case 'middle':
        return parentStart.plus(remainingSpace.dividedBy(2))
      case 'end':
        return parentStart.plus(remainingSpace)
    }
  }
}
