import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'
import type { PocketOrientationSchema } from '../schemas/components'
import type { RectSchema } from '../schemas/geometry'
import type { PocketItemSchema } from '../schemas/pocketItem'
import { d } from '../testData'
import { narrowers } from '../utils/narrowers'
import { calculatePocketItem } from './calculatePocketItem'

const rect: RectSchema = {
  x: new BigNumber(10),
  y: new BigNumber(20),
  width: new BigNumber(120),
  height: new BigNumber(150),
}
const orientations: PocketOrientationSchema[] = ['up', 'down', 'left', 'right']
const items: PocketItemSchema[] = [
  {
    type: 'pocket-item',
    id: 'card',
    name: 'Custom card',
    width: 85.6,
    height: 53.98,
    topLeftRadius: 3.18,
    topRightRadius: 3.18,
    bottomLeftRadius: 3.18,
    bottomRightRadius: 3.18,
  },
  {
    type: 'pocket-item',
    id: 'note',
    name: 'Custom banknote',
    width: 70,
    height: 154,
    topLeftRadius: 0,
    topRightRadius: 0,
    bottomLeftRadius: 0,
    bottomRightRadius: 0,
  },
]

describe.each(items)('calculatePocketItem: $id', (source) => {
  describe.each(['t-pocket', 'front-pocket'] as const)('%s', (pocketType) => {
    it.each(orientations)('positions the explicit dimensions for a %s opening', (orientation) => {
      const fields = { id: 'pocket', itemIds: [source.id], itemCrossAxisOffset: -3, itemOpeningOffset: 7 }
      const pocket = pocketType === 't-pocket' ? d.tPocket(fields) : d.frontPocket(fields)
      const item = calculatePocketItem(source, pocket, d.pocketCluster({ id: 'cluster', orientation }), rect)
      const centerX = 10 + (120 - source.width) / 2 - 3
      const centerY = 20 + (150 - source.height) / 2 - 3
      const positions: Record<PocketOrientationSchema, { x: number; y: number }> = {
        up: { x: centerX, y: 170 - source.height - 7 },
        down: { x: centerX, y: 27 },
        left: { x: 130 - source.width - 7, y: centerY },
        right: { x: 17, y: centerY },
      }
      expect(item.item).toBe(source)
      expect(item.boundingRect.width.toNumber()).toBe(source.width)
      expect(item.boundingRect.height.toNumber()).toBe(source.height)
      expect(item.boundingRect.x.toNumber()).toBeCloseTo(positions[orientation].x)
      expect(item.boundingRect.y.toNumber()).toBeCloseTo(positions[orientation].y)
      expect(Object.values(item.cornerRadius).map((value) => value.toNumber())).toEqual([
        source.topLeftRadius,
        source.topRightRadius,
        source.bottomLeftRadius,
        source.bottomRightRadius,
      ])
      expect(item.path.commands.filter(narrowers.path.is.arcTo)).toHaveLength(source.topLeftRadius === 0 ? 0 : 4)
    })
  })
})

it('clamps computed radii to the item dimensions without changing the source', () => {
  const source: PocketItemSchema = {
    ...items[0],
    width: 10,
    height: 20,
    topLeftRadius: 100,
    topRightRadius: 100,
    bottomLeftRadius: 100,
    bottomRightRadius: 100,
  }
  const item = calculatePocketItem(source, d.frontPocket({ id: 'pocket' }), d.pocketCluster({ id: 'cluster' }), rect)
  expect(Object.values(item.cornerRadius).map((radius) => radius.toNumber())).toEqual([5, 5, 5, 5])
  expect(source.topLeftRadius).toBe(100)
})
