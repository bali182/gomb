import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { POSITION_EPSILON } from '../../constants/layout'
import type { RectSchema } from '../../schemas/geometry'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { createLayoutCalculator } from './index'

const ownerBounds: RectSchema = {
  x: new BigNumber(0),
  y: new BigNumber(0),
  width: new BigNumber(100),
  height: new BigNumber(80),
}

describe('createLayoutCalculator', () => {
  it('creates and calculates a horizontal layout', () => {
    const layout = d.horizontalLayout({ gap: 5 })
    const children = [d.panel({ id: 'panel', width: 20, height: 10 })]
    const result = createLayoutCalculator(layout, children).calculate(ownerBounds)

    expect(result.data.type).toBe('horizontal-layout')
    if (result.data.type === 'horizontal-layout') {
      expect(result.data.computedLayoutGap.toNumber()).toBe(5)
    }
    t.expectRect(result.assigned.panel, { x: 0, y: 35, width: 20, height: 10 })
    t.expectRect(result.computed.panel, { x: 0, y: 35, width: 20, height: 10 })
  })

  it('creates and calculates a vertical layout', () => {
    const layout = d.verticalLayout()
    const children = [d.panel({ id: 'panel', width: 20, height: 10 })]
    const result = createLayoutCalculator(layout, children).calculate(ownerBounds)

    expect(result.data.type).toBe('vertical-layout')
    if (result.data.type === 'vertical-layout') {
      expect(result.data.computedLayoutGap.toNumber()).toBe(0)
    }
    t.expectRect(result.assigned.panel, { x: 40, y: 0, width: 20, height: 10 })
  })

  it('creates and calculates an anchored layout', () => {
    const layout = d.anchoredLayout()
    const children = [d.panel({ id: 'panel', width: 30, height: 20 })]
    const result = createLayoutCalculator(layout, children).calculate(ownerBounds)

    expect(result.data.type).toBe('anchored-layout')
    t.expectRect(result.assigned.panel, { x: 35, y: 30, width: 30, height: 20 })
  })

  it('creates and calculates a pocket-cluster layout', () => {
    const layout = d.pocketClusterLayout()
    const children = [d.frontPocket({ id: 'pocket' })]
    const result = createLayoutCalculator(layout, children).calculate(ownerBounds)

    expect(result.data.type).toBe('pocket-cluster-layout')
    if (result.data.type === 'pocket-cluster-layout') {
      expect(result.data.computedPocketStep.toNumber()).toBe(10)
    }
    t.expectRect(result.assigned.pocket, { x: 0, y: 0, width: 100, height: 80 })
  })

  it('passes children through to the concrete calculator validation', () => {
    const layout = d.horizontalLayout()
    expect(() => createLayoutCalculator(layout, [d.hole({ id: 'hole' })]).calculate(ownerBounds)).toThrow(
      'Unsupported child component type: hole',
    )
  })

  describe('nested layout composition', () => {
    it('uses each layout when layouts are nested multiple levels deep', () => {
      const outer = d.panel({
        id: 'outer',
        width: 100,
        height: 0,
        autoWidth: false,
        autoHeight: true,
      })
      const rootResult = createLayoutCalculator(d.horizontalLayout(), [outer]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })
      const inner = d.panel({
        id: 'inner',
        width: 0,
        height: 50,
        autoWidth: true,
        autoHeight: false,
      })
      const outerResult = createLayoutCalculator(d.verticalLayout({ gap: 10 }), [inner]).calculate(
        rootResult.computed.outer,
      )
      const left = d.panel({
        id: 'left',
        width: 20,
        height: 0,
        autoWidth: false,
        autoHeight: true,
      })
      const right = d.panel({
        id: 'right',
        width: 30,
        height: 0,
        autoWidth: false,
        autoHeight: true,
      })
      const innerResult = createLayoutCalculator(d.horizontalLayout({ gap: 5 }), [left, right]).calculate(
        outerResult.computed.inner,
      )

      t.expectRect(rootResult.computed.outer, { x: 0, y: 0, width: 100, height: 100 })
      t.expectRect(outerResult.computed.inner, { x: 0, y: 0, width: 100, height: 50 })
      t.expectRect(innerResult.computed.left, { x: 0, y: 0, width: 20, height: 50 })
      t.expectRect(innerResult.computed.right, { x: 25, y: 0, width: 30, height: 50 })
    })

    it('uses the nested panel placement anchor instead of the parent layout', () => {
      const container = d.panel({
        id: 'container',
        width: 100,
        height: 0,
        autoWidth: false,
        autoHeight: true,
      })
      const rootResult = createLayoutCalculator(d.horizontalLayout(), [container]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })
      const child = d.panel({
        id: 'child',
        width: 0,
        height: 60,
        autoWidth: true,
        autoHeight: false,
        placement: d.horizontalPlacement({ anchor: 'end' }),
      })
      const innerResult = createLayoutCalculator(d.horizontalLayout(), [child]).calculate(rootResult.computed.container)

      t.expectRect(rootResult.computed.container, { x: 0, y: 0, width: 100, height: 100 })
      t.expectRect(innerResult.computed.child, { x: 0, y: 40, width: 100, height: 60 })
    })

    it('lays out children inside the computed rectangle of an anchored, stretched parent', () => {
      const host = d.panel({
        id: 'host',
        width: 0,
        height: 0,
        autoWidth: true,
        autoHeight: true,
        rightStretch: 10,
        topStretch: 5,
        placement: d.anchoredPlacement({ xOffset: -20 }),
      })
      const anchoredResult = createLayoutCalculator(d.anchoredLayout(), [host]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(80),
      })
      const left = d.panel({
        id: 'left',
        width: 0,
        height: 0,
        autoWidth: true,
        autoHeight: true,
      })
      const right = d.panel({
        id: 'right',
        width: 0,
        height: 0,
        autoWidth: true,
        autoHeight: true,
      })
      const faceResult = createLayoutCalculator(d.horizontalLayout({ gap: 10 }), [left, right]).calculate(
        anchoredResult.computed.host,
      )

      t.expectRect(anchoredResult.assigned.host, { x: -20, y: 0, width: 100, height: 80 })
      t.expectRect(anchoredResult.computed.host, { x: -20, y: -5, width: 110, height: 85 })
      t.expectRect(faceResult.computed.left, { x: -20, y: -5, width: 50, height: 85 })
      t.expectRect(faceResult.computed.right, { x: 40, y: -5, width: 50, height: 85 })
    })

    it.each(['horizontal', 'vertical'] as const)(
      'keeps nested dimensions positive when the outer %s layout has no available space',
      (orientation) => {
        const horizontalOuter = orientation === 'horizontal'
        const fixed = d.panel({
          id: 'fixed',
          width: 120,
          height: 120,
          autoWidth: false,
          autoHeight: false,
        })
        const container = d.panel({
          id: 'container',
          width: 0,
          height: 0,
          autoWidth: true,
          autoHeight: true,
        })
        const outerResult = createLayoutCalculator(horizontalOuter ? d.horizontalLayout() : d.verticalLayout(), [
          fixed,
          container,
        ]).calculate({
          x: new BigNumber(0),
          y: new BigNumber(0),
          width: new BigNumber(100),
          height: new BigNumber(100),
        })
        const containerRect = outerResult.computed.container
        if (horizontalOuter) {
          t.expectRect(containerRect, { x: 120, y: 0, width: POSITION_EPSILON, height: 100 })
        } else {
          t.expectRect(containerRect, { x: 0, y: 120, width: 100, height: POSITION_EPSILON })
        }
        const innerFixed = d.panel({
          id: 'inner-fixed',
          width: 100,
          height: 100,
          autoWidth: false,
          autoHeight: false,
        })
        const innerAuto = d.panel({
          id: 'inner-auto',
          width: 0,
          height: 0,
          autoWidth: true,
          autoHeight: true,
        })
        const innerResult = createLayoutCalculator(horizontalOuter ? d.verticalLayout() : d.horizontalLayout(), [
          innerFixed,
          innerAuto,
        ]).calculate(containerRect)
        const innerAutoRect = innerResult.computed['inner-auto']

        expect(innerAutoRect.width.eq(POSITION_EPSILON)).toBe(true)
        expect(innerAutoRect.height.eq(POSITION_EPSILON)).toBe(true)
        expect(Number.isFinite(innerAutoRect.x.toNumber())).toBe(true)
        expect(Number.isFinite(innerAutoRect.y.toNumber())).toBe(true)
        expect(innerAutoRect.x.gte(containerRect.x)).toBe(true)
        expect(innerAutoRect.y.gte(containerRect.y)).toBe(true)
      },
    )
  })
})
