import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import type { HasCornerRadiusSchema, PocketOrientationSchema } from '../../schemas/common'
import type { CornerRadiusSchema } from '../../schemas/geometry'
import { d } from '../../testData'
import { getFrontPocketCornerRadiusLimits } from './getFrontPocketCornerRadiusLimits'

const openingCorners: Record<PocketOrientationSchema, readonly (keyof CornerRadiusSchema)[]> = {
  up: ['topLeft', 'topRight'],
  down: ['bottomLeft', 'bottomRight'],
  left: ['topLeft', 'bottomLeft'],
  right: ['topRight', 'bottomRight'],
}

const radiusFields: Record<keyof CornerRadiusSchema, keyof HasCornerRadiusSchema> = {
  topLeft: 'topLeftRadius',
  topRight: 'topRightRadius',
  bottomLeft: 'bottomLeftRadius',
  bottomRight: 'bottomRightRadius',
}

const boundingRect = d.rect({ width: 100, height: 100 })

describe.each<PocketOrientationSchema>(['up', 'down', 'left', 'right'])(
  'getFrontPocketCornerRadiusLimits: %s',
  (pocketOrientation) => {
    it('ignores opening-side radii and parent minima with an informational zero maximum', () => {
      const radius = d.cornerRadius({ topLeft: 20, topRight: 20, bottomLeft: 20, bottomRight: 20 })
      const limits = getFrontPocketCornerRadiusLimits({
        pocketOrientation,
        boundingRect,
        cornerRadius: radius,
        parentBoundingRect: boundingRect,
        parentCornerRadius: radius,
      })

      for (const corner of openingCorners[pocketOrientation]) {
        expect(limits[radiusFields[corner]]).toEqual({
          max: { value: new BigNumber(0), reason: 'pocket-opening-corner-radius-ignored', severity: 'info' },
        })
      }
    })

    it('does not let ignored own or parent radii reduce the closed-side limits', () => {
      const radius = d.cornerRadius({ topLeft: 10, topRight: 20, bottomLeft: 30, bottomRight: 40 })
      let withoutOpening: CornerRadiusSchema = { ...radius }
      let largeOpening: CornerRadiusSchema = { ...radius }
      let parentRadius = d.cornerRadius()
      for (const corner of openingCorners[pocketOrientation]) {
        withoutOpening = { ...withoutOpening, [corner]: new BigNumber(0) }
        largeOpening = { ...largeOpening, [corner]: new BigNumber(1000) }
        parentRadius = { ...parentRadius, [corner]: new BigNumber(1000) }
      }

      const expected = getFrontPocketCornerRadiusLimits({
        pocketOrientation,
        boundingRect,
        cornerRadius: withoutOpening,
      })
      const actual = getFrontPocketCornerRadiusLimits({
        pocketOrientation,
        boundingRect,
        cornerRadius: largeOpening,
        parentBoundingRect: boundingRect,
        parentCornerRadius: parentRadius,
      })

      expect(actual).toEqual(expected)
    })

    it('preserves parent minima and neighbouring-corner limits on the closed side', () => {
      const limits = getFrontPocketCornerRadiusLimits({
        pocketOrientation,
        boundingRect,
        cornerRadius: d.cornerRadius(),
        parentBoundingRect: boundingRect,
        parentCornerRadius: d.cornerRadius({ topLeft: 40, topRight: 40, bottomLeft: 40, bottomRight: 40 }),
      })

      for (const corner of Object.keys(radiusFields) as (keyof CornerRadiusSchema)[]) {
        if (openingCorners[pocketOrientation].includes(corner)) {
          continue
        }
        expect(limits[radiusFields[corner]]).toEqual({
          min: { value: new BigNumber(40), reason: 'parent-corner-radius', severity: 'info' },
          max: { value: new BigNumber(60), reason: 'corner-radii-share-edge', severity: 'warning' },
        })
      }
    })

    it('keeps the radius inputs unchanged', () => {
      const radius = d.cornerRadius({ topLeft: 30, topRight: 30, bottomLeft: 30, bottomRight: 30 })
      const parentBoundingRect = d.rect({ width: 100, height: 100 })
      const parentCornerRadius = d.cornerRadius({ topLeft: 10, topRight: 10, bottomLeft: 10, bottomRight: 10 })
      const before = JSON.stringify({ radius, parentBoundingRect, parentCornerRadius })

      getFrontPocketCornerRadiusLimits({
        pocketOrientation,
        boundingRect,
        cornerRadius: radius,
        parentBoundingRect,
        parentCornerRadius,
      })

      expect(JSON.stringify({ radius, parentBoundingRect, parentCornerRadius })).toBe(before)
    })
  },
)
