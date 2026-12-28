import BigNumber from 'bignumber.js'

import type { PocketSchema } from '../../schemas/components'
import type { RectSchema } from '../../schemas/geometry'
import type { PocketClusterLayoutSchema } from '../../schemas/layouts'
import type { PocketStepLimitsSchema } from '../../schemas/limits'

export const getPocketStepLimits = (
  layout: PocketClusterLayoutSchema,
  children: readonly PocketSchema[],
  ownerBounds: RectSchema,
): PocketStepLimitsSchema => {
  const isVertical = layout.pocketOrientation === 'up' || layout.pocketOrientation === 'down'
  const stackLength = isVertical ? ownerBounds.height : ownerBounds.width
  const maximum = children.length === 0 ? new BigNumber(0) : stackLength.dividedBy(children.length)

  return {
    pocketStep: {
      max: {
        value: maximum,
        reason: 'cluster-size-and-pocket-count',
        severity: 'warning',
      },
    },
  }
}
