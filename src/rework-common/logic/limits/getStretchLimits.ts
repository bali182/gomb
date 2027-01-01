import BigNumber from 'bignumber.js'

import { POSITION_EPSILON } from '../../constants/layout'
import type { HasStretchSchema } from '../../schemas/common'
import type { RectSchema } from '../../schemas/geometry'
import type { StretchLimitsSchema } from '../../schemas/limits'
import type { NumericBoundSchema } from '../../schemas/limitsCommon'

export const getStretchLimits = (stretch: HasStretchSchema, assignedRect: RectSchema): StretchLimitsSchema => ({
  leftStretch: { min: getMinimumStretch(stretch.rightStretch, assignedRect.width) },
  rightStretch: { min: getMinimumStretch(stretch.leftStretch, assignedRect.width) },
  topStretch: { min: getMinimumStretch(stretch.bottomStretch, assignedRect.height) },
  bottomStretch: { min: getMinimumStretch(stretch.topStretch, assignedRect.height) },
})

const getMinimumStretch = (oppositeStretch: number, size: BigNumber): NumericBoundSchema => {
  const opposite = new BigNumber(oppositeStretch)
  const compressibleSize = size.minus(POSITION_EPSILON)
  const halfSize = compressibleSize.dividedBy(2)
  const value = opposite.lt(halfSize.negated()) ? halfSize.negated() : compressibleSize.plus(opposite).negated()
  return {
    value,
    reason: opposite.isZero() ? 'stretch-component-size' : 'stretch-opposite-edge',
    severity: 'warning',
  }
}
