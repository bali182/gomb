import BigNumber from 'bignumber.js'
import { ZERO } from '../../constants/layout'
import type { PocketItemLimitsSchema } from '../../schemas/limits'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { getCornerRadius } from '../cornerRadiusUtils'
import { getCornerRadiusLimits } from './getCornerRadiusLimits'

export const getPocketItemLimits = (pocketItem: PocketItemSchema): PocketItemLimitsSchema => ({
  type: pocketItem.type,
  ...getCornerRadiusLimits({
    boundingRect: {
      x: ZERO,
      y: ZERO,
      width: new BigNumber(pocketItem.width),
      height: new BigNumber(pocketItem.height),
    },
    cornerRadius: getCornerRadius(pocketItem),
  }),
})
