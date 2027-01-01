import BigNumber from 'bignumber.js'

import { ZERO } from '../../constants/layout'
import type { PocketSchema } from '../../schemas/components'
import type { RectSchema } from '../../schemas/geometry'
import type { PocketClusterCalculationDataSchema } from '../../schemas/layoutCalculator'
import type { PocketClusterLayoutSchema } from '../../schemas/layouts'
import { clamp } from '../../utils/clamp'
import { narrowers } from '../../utils/narrowers'
import { partialLimits } from '../limits'
import { LayoutCalculator } from './LayoutCalculator'

export class PocketClusterLayoutCalculator extends LayoutCalculator<
  PocketClusterLayoutSchema,
  PocketClusterCalculationDataSchema
> {
  protected calculateData(ownerBounds: RectSchema): PocketClusterCalculationDataSchema {
    const pockets = this.getPockets()
    const maximumStep = partialLimits.pocketStep(this.layout, pockets, ownerBounds).pocketStep?.max?.value

    return {
      type: this.layout.type,
      computedPocketStep: clamp(this.layout.pocketStep, ZERO, maximumStep),
    }
  }

  protected calculateAssignedRects(
    ownerBounds: RectSchema,
    data: PocketClusterCalculationDataSchema,
  ): Record<string, RectSchema> {
    const pockets = this.getPockets()
    const step = data.computedPocketStep
    const vertical = this.layout.pocketOrientation === 'up' || this.layout.pocketOrientation === 'down'
    const stackLength = vertical ? ownerBounds.height : ownerBounds.width
    const depth = stackLength.minus(BigNumber.maximum(new BigNumber(pockets.length).minus(1), ZERO).times(step))
    const assigned: Record<string, RectSchema> = {}

    for (const [index, pocket] of pockets.entries()) {
      const offset = new BigNumber(index)
      const reverseOffset = new BigNumber(pockets.length).minus(1).minus(index)
      switch (this.layout.pocketOrientation) {
        case 'up':
          assigned[pocket.id] = {
            x: ownerBounds.x,
            y: ownerBounds.y.plus(offset.times(step)),
            width: ownerBounds.width,
            height: depth,
          }
          break
        case 'down':
          assigned[pocket.id] = {
            x: ownerBounds.x,
            y: ownerBounds.y.plus(reverseOffset.times(step)),
            width: ownerBounds.width,
            height: depth,
          }
          break
        case 'left':
          assigned[pocket.id] = {
            x: ownerBounds.x.plus(offset.times(step)),
            y: ownerBounds.y,
            width: depth,
            height: ownerBounds.height,
          }
          break
        case 'right':
          assigned[pocket.id] = {
            x: ownerBounds.x.plus(reverseOffset.times(step)),
            y: ownerBounds.y,
            width: depth,
            height: ownerBounds.height,
          }
          break
      }
    }

    return assigned
  }

  protected calculateComputedRects(
    _ownerBounds: RectSchema,
    _data: PocketClusterCalculationDataSchema,
    assigned: Record<string, RectSchema>,
  ): Record<string, RectSchema> {
    const computed: Record<string, RectSchema> = {}
    for (const pocket of this.getPockets()) {
      computed[pocket.id] = { ...assigned[pocket.id] }
    }
    return computed
  }

  private getPockets(): PocketSchema[] {
    const pockets: PocketSchema[] = []
    for (const child of this.children) {
      if (!narrowers.is.pocket(child)) {
        throw new Error(`Unsupported child component type: ${child.type}`)
      }
      pockets.push(child)
    }
    return pockets
  }
}
