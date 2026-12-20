import BigNumber from 'bignumber.js'

import type { PocketClusterSchema, PocketSchema } from '../schemas/components'
import type { ComputedPocketItemSchema } from '../schemas/computed'
import type { RectSchema } from '../schemas/geometry'
import type { PocketItemSchema } from '../schemas/pocketItem'
import { calculateRectPath } from './calculateRectPath'
import { getCornerRadius } from './cornerRadiusUtils'
import { getAdjustedCornerRadius } from './getAdjustedCornerRadius'
import { getPocketItemLimits } from './limits/getPocketItemLimits'

export const calculatePocketItem = (
  item: PocketItemSchema,
  pocket: PocketSchema,
  pocketCluster: PocketClusterSchema,
  pocketBoundingRect: RectSchema,
): ComputedPocketItemSchema => {
  const boundingRect = getItemBoundingRect(item, pocket, pocketCluster, pocketBoundingRect)

  const cornerRadius = getAdjustedCornerRadius(getCornerRadius(item), getPocketItemLimits(item))

  return {
    type: 'computed-pocket-item',
    item,
    boundingRect,
    cornerRadius,
    path: calculateRectPath(boundingRect, cornerRadius),
  }
}

const getItemBoundingRect = (
  item: PocketItemSchema,
  pocket: PocketSchema,
  pocketCluster: PocketClusterSchema,
  pocketBoundingRect: RectSchema,
): RectSchema => {
  const itemWidth = new BigNumber(item.width)
  const itemHeight = new BigNumber(item.height)
  const horizontallyCenteredX = pocketBoundingRect.x.plus(pocketBoundingRect.width.minus(itemWidth).dividedBy(2))
  const verticallyCenteredY = pocketBoundingRect.y.plus(pocketBoundingRect.height.minus(itemHeight).dividedBy(2))

  switch (pocketCluster.orientation) {
    case 'up':
      return {
        x: horizontallyCenteredX.plus(pocket.itemCrossAxisOffset),
        y: pocketBoundingRect.y.plus(pocketBoundingRect.height).minus(itemHeight).minus(pocket.itemOpeningOffset),
        width: itemWidth,
        height: itemHeight,
      }
    case 'down':
      return {
        x: horizontallyCenteredX.plus(pocket.itemCrossAxisOffset),
        y: pocketBoundingRect.y.plus(pocket.itemOpeningOffset),
        width: itemWidth,
        height: itemHeight,
      }
    case 'left':
      return {
        x: pocketBoundingRect.x.plus(pocketBoundingRect.width).minus(itemWidth).minus(pocket.itemOpeningOffset),
        y: verticallyCenteredY.plus(pocket.itemCrossAxisOffset),
        width: itemWidth,
        height: itemHeight,
      }
    case 'right':
      return {
        x: pocketBoundingRect.x.plus(pocket.itemOpeningOffset),
        y: verticallyCenteredY.plus(pocket.itemCrossAxisOffset),
        width: itemWidth,
        height: itemHeight,
      }
  }
}
