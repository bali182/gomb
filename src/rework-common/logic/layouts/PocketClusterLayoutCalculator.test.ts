import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import type { PocketOrientationSchema } from '../../schemas/common'
import type { PocketSchema } from '../../schemas/components'
import type { RectSchema } from '../../schemas/geometry'
import { d } from '../../testData'
import type { ExpectedRectSchema } from '../../testHelpers'
import { t } from '../../testHelpers'
import { PocketClusterLayoutCalculator } from './PocketClusterLayoutCalculator'

const createOwnerBounds = (orientation: PocketOrientationSchema): RectSchema => {
  const vertical = orientation === 'up' || orientation === 'down'
  return {
    x: new BigNumber(11),
    y: new BigNumber(17),
    width: new BigNumber(vertical ? 100 : 120),
    height: new BigNumber(vertical ? 120 : 100),
  }
}

const createPockets = (count: number): PocketSchema[] =>
  Array.from({ length: count }, (_, index) =>
    index % 2 === 0 ? d.frontPocket({ id: String(index) }) : d.tPocket({ id: String(index) }),
  )

describe.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])(
  'PocketClusterLayoutCalculator: %s',
  (orientation) => {
    const vertical = orientation === 'up' || orientation === 'down'

    it.each([0, 1, 3, 5, 8])('clamps the step and keeps %i children unchanged', (count) => {
      const layout = d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 200 })
      const pockets = createPockets(count)
      const ownerBounds = createOwnerBounds(orientation)
      const layoutSnapshot = structuredClone(layout)
      const pocketsSnapshot = structuredClone(pockets)
      const result = new PocketClusterLayoutCalculator(layout, pockets).calculate(ownerBounds)
      const expectedStep = count === 0 ? 0 : 120 / count

      expect(result.data.type).toBe('pocket-cluster-layout')
      expect(result.data.computedPocketStep).toBeInstanceOf(BigNumber)
      expect(result.data.computedPocketStep.toNumber()).toBeCloseTo(expectedStep, 10)
      expect(Object.keys(result.assigned)).toHaveLength(count)
      expect(Object.keys(result.computed)).toEqual(Object.keys(result.assigned))
      for (const id of Object.keys(result.assigned)) {
        t.expectSameRect(result.computed[id], result.assigned[id])
      }
      if (count === 0) {
        expect(result.assigned).toEqual({})
        expect(result.computed).toEqual({})
      }
      expect(layout).toEqual(layoutSnapshot)
      expect(pockets).toEqual(pocketsSnapshot)
      expect(ownerBounds.x.toNumber()).toBe(11)
      expect(ownerBounds.y.toNumber()).toBe(17)
      expect(ownerBounds.width.toNumber()).toBe(vertical ? 100 : 120)
      expect(ownerBounds.height.toNumber()).toBe(vertical ? 120 : 100)
    })

    it('uses the clamped step for three pocket positions and depth', () => {
      const layout = d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 200 })
      const pockets = createPockets(3)
      const ownerBounds = createOwnerBounds(orientation)
      const result = new PocketClusterLayoutCalculator(layout, pockets).calculate(ownerBounds)
      const expectedRects: Record<string, ExpectedRectSchema> =
        orientation === 'up'
          ? {
              '0': { x: 11, y: 17, width: 100, height: 40 },
              '1': { x: 11, y: 57, width: 100, height: 40 },
              '2': { x: 11, y: 97, width: 100, height: 40 },
            }
          : orientation === 'down'
            ? {
                '0': { x: 11, y: 97, width: 100, height: 40 },
                '1': { x: 11, y: 57, width: 100, height: 40 },
                '2': { x: 11, y: 17, width: 100, height: 40 },
              }
            : orientation === 'left'
              ? {
                  '0': { x: 11, y: 17, width: 40, height: 100 },
                  '1': { x: 51, y: 17, width: 40, height: 100 },
                  '2': { x: 91, y: 17, width: 40, height: 100 },
                }
              : {
                  '0': { x: 91, y: 17, width: 40, height: 100 },
                  '1': { x: 51, y: 17, width: 40, height: 100 },
                  '2': { x: 11, y: 17, width: 40, height: 100 },
                }

      expect(result.data.computedPocketStep.toNumber()).toBe(40)
      expect(Object.keys(result.assigned)).toEqual(['0', '1', '2'])
      expect(Object.keys(result.computed)).toEqual(['0', '1', '2'])
      for (const id of ['0', '1', '2']) {
        t.expectRect(result.assigned[id], expectedRects[id])
        t.expectSameRect(result.computed[id], result.assigned[id])
      }
    })

    it('preserves a fitting step and calculates depth from it', () => {
      const layout = d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 10 })
      const pockets = createPockets(3)
      const ownerBounds = createOwnerBounds(orientation)
      const result = new PocketClusterLayoutCalculator(layout, pockets).calculate(ownerBounds)

      expect(result.data.computedPocketStep.toNumber()).toBe(10)
      if (vertical) {
        const firstY = orientation === 'up' ? 17 : 37
        const lastY = orientation === 'up' ? 37 : 17
        t.expectRect(result.assigned['0'], { x: 11, y: firstY, width: 100, height: 100 })
        t.expectRect(result.assigned['2'], { x: 11, y: lastY, width: 100, height: 100 })
      } else {
        const firstX = orientation === 'left' ? 11 : 31
        const lastX = orientation === 'left' ? 31 : 11
        t.expectRect(result.assigned['0'], { x: firstX, y: 17, width: 100, height: 100 })
        t.expectRect(result.assigned['2'], { x: lastX, y: 17, width: 100, height: 100 })
      }
    })

    it('clamps negative steps to zero', () => {
      const layout = d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: -5 })
      const pockets = createPockets(2)
      const ownerBounds = createOwnerBounds(orientation)
      const result = new PocketClusterLayoutCalculator(layout, pockets).calculate(ownerBounds)
      const expectedRect: ExpectedRectSchema = vertical
        ? { x: 11, y: 17, width: 100, height: 120 }
        : { x: 11, y: 17, width: 120, height: 100 }

      expect(result.data.computedPocketStep.isZero()).toBe(true)
      t.expectRect(result.assigned['0'], expectedRect)
      t.expectRect(result.assigned['1'], expectedRect)
      t.expectRect(result.computed['0'], expectedRect)
      t.expectRect(result.computed['1'], expectedRect)
    })

    it('uses a zero step for a zero-size owner', () => {
      const layout = d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 10 })
      const pockets = createPockets(3)
      const result = new PocketClusterLayoutCalculator(layout, pockets).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(0),
        height: new BigNumber(0),
      })
      const expectedRect: ExpectedRectSchema = { x: 0, y: 0, width: 0, height: 0 }

      expect(result.data.computedPocketStep.isZero()).toBe(true)
      for (const id of ['0', '1', '2']) {
        t.expectRect(result.assigned[id], expectedRect)
        t.expectRect(result.computed[id], expectedRect)
      }
    })

    it.each([1, 3, 5])('uses %i children in the step limit and depth', (count) => {
      const layout = d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 200 })
      const pockets = createPockets(count)
      const result = new PocketClusterLayoutCalculator(layout, pockets).calculate(createOwnerBounds(orientation))
      const expectedStep = 120 / count
      const expectedDepth = 120 - (count - 1) * expectedStep
      const firstRect = result.assigned['0']

      expect(result.data.computedPocketStep.toNumber()).toBeCloseTo(expectedStep, 10)
      if (vertical) {
        expect(firstRect.width.toNumber()).toBeCloseTo(100, 10)
        expect(firstRect.height.toNumber()).toBeCloseTo(expectedDepth, 10)
      } else {
        expect(firstRect.width.toNumber()).toBeCloseTo(expectedDepth, 10)
        expect(firstRect.height.toNumber()).toBeCloseTo(100, 10)
      }
      for (const id of Object.keys(result.assigned)) {
        t.expectSameRect(result.computed[id], result.assigned[id])
      }
    })

    it('throws for a Panel child', () => {
      expect(() =>
        new PocketClusterLayoutCalculator(d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 10 }), [
          d.panel({ id: 'panel' }),
        ]).calculate(createOwnerBounds(orientation)),
      ).toThrow('Unsupported child component type: panel')
    })

    it('throws for a Hole child', () => {
      expect(() =>
        new PocketClusterLayoutCalculator(d.pocketClusterLayout({ pocketOrientation: orientation, pocketStep: 10 }), [
          d.hole({ id: 'hole' }),
        ]).calculate(createOwnerBounds(orientation)),
      ).toThrow('Unsupported child component type: hole')
    })
  },
)
