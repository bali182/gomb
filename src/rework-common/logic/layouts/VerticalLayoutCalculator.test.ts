import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { POSITION_EPSILON } from '../../constants/layout'
import type { RectSchema } from '../../schemas/geometry'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { VerticalLayoutCalculator } from './VerticalLayoutCalculator'

type SpaceDistributionTestCase = {
  name: string
  fixedSizes: number[]
  autoCount: number
  autoGap: boolean
  gap: number
  expectedGap: number
  expectedAutoSize: number
}

type OpposingStretchTestCase = {
  first: number
  second: number
  adjustedFirst: number
  adjustedSecond: number
  firstMinimum: number
  secondMinimum: number
  expectedSize: number
}

describe('VerticalLayoutCalculator', () => {
  it('places fixed children using layout and placement anchors', () => {
    const layout = d.verticalLayout({ gap: 5 })
    const children = [
      d.panel({
        id: 'first',
        width: 10,
        height: 30,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'second',
        width: 20,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'middle' }),
      }),
      d.panel({
        id: 'third',
        width: 30,
        height: 10,
        placement: d.verticalPlacement({ anchor: 'end' }),
      }),
    ]
    const snapshot = structuredClone(children)
    const ownerBounds: RectSchema = {
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)

    expect(result.data.type).toBe('vertical-layout')
    expect(result.data.computedLayoutGap.toNumber()).toBe(5)
    t.expectRect(result.assigned.first, { x: 10, y: 20, width: 10, height: 30 })
    t.expectRect(result.assigned.second, { x: 30, y: 55, width: 20, height: 20 })
    t.expectRect(result.assigned.third, { x: 40, y: 80, width: 30, height: 10 })
    for (const id of Object.keys(result.assigned)) {
      t.expectSameRect(result.computed[id], result.assigned[id])
    }
    expect(children).toEqual(snapshot)
    expect(ownerBounds.x.toNumber()).toBe(10)
    expect(ownerBounds.y.toNumber()).toBe(20)
    expect(ownerBounds.width.toNumber()).toBe(60)
    expect(ownerBounds.height.toNumber()).toBe(100)
  })

  it.each(['start', 'middle', 'end'] as const)('aligns main-axis content for anchor %s', (anchor) => {
    const layout = d.verticalLayout({ gap: 10, anchor })
    const children = [
      d.panel({
        id: 'first',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'second',
        width: 20,
        height: 30,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const ownerBounds: RectSchema = {
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)
    const firstY = anchor === 'start' ? 20 : anchor === 'middle' ? 40 : 60

    t.expectRect(result.assigned.first, { x: 10, y: firstY, width: 10, height: 20 })
    t.expectRect(result.assigned.second, { x: 10, y: firstY + 30, width: 20, height: 30 })
  })

  it.each(['start', 'middle', 'end'] as const)('positions the cross axis for placement anchor %s', (anchor) => {
    const layout = d.verticalLayout()
    const children = [
      d.panel({
        id: 'panel',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor }),
      }),
    ]
    const ownerBounds: RectSchema = {
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)
    const x = anchor === 'start' ? 10 : anchor === 'middle' ? 35 : 60

    t.expectRect(result.assigned.panel, { x, y: 20, width: 10, height: 20 })
  })

  it('fills auto main sizes and leaves the last auto child the remainder', () => {
    const layout = d.verticalLayout({ gap: 5 })
    const children = [
      d.panel({
        id: 'fixed',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'auto-one',
        width: 20,
        autoHeight: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'auto-two',
        width: 30,
        autoHeight: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const ownerBounds: RectSchema = {
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)

    t.expectRect(result.assigned.fixed, { x: 10, y: 20, width: 10, height: 20 })
    t.expectRect(result.assigned['auto-one'], { x: 10, y: 45, width: 20, height: 35 })
    t.expectRect(result.assigned['auto-two'], { x: 10, y: 85, width: 30, height: 35 })
  })

  it('keeps the total auto main size equal to the available owner size', () => {
    const layout = d.verticalLayout()
    const children = ['first', 'second', 'third'].map((id) =>
      d.panel({
        id,
        width: 10,
        autoHeight: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    )
    const ownerBounds: RectSchema = {
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)
    const heights = Object.values(result.assigned).map((rect) => rect.height)
    const totalHeight = heights.reduce((sum, height) => sum.plus(height), new BigNumber(0))

    expect(heights[0].eq(new BigNumber(100).dividedBy(3))).toBe(true)
    expect(heights[1].eq(new BigNumber(100).dividedBy(3))).toBe(true)
    expect(heights[2].eq(new BigNumber(100).minus(heights[0]).minus(heights[1]))).toBe(true)
    expect(totalHeight.eq(100)).toBe(true)
  })

  it('fills auto cross sizes from the owner and anchors fixed cross sizes', () => {
    const layout = d.verticalLayout()
    const children = [
      d.panel({
        id: 'auto-cross',
        width: 10,
        height: 20,
        autoWidth: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'fixed-cross',
        width: 20,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'middle' }),
      }),
    ]
    const ownerBounds: RectSchema = {
      x: new BigNumber(0),
      y: new BigNumber(10),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)

    t.expectRect(result.assigned['auto-cross'], { x: 0, y: 10, width: 60, height: 20 })
    t.expectRect(result.assigned['fixed-cross'], { x: 20, y: 30, width: 20, height: 20 })
  })

  it('clamps fixed and auto sizes to POSITION_EPSILON', () => {
    const layout = d.verticalLayout()
    const children = [
      d.panel({
        id: 'fixed',
        width: -10,
        height: 0,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'auto',
        autoWidth: true,
        autoHeight: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const ownerBounds: RectSchema = {
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(0),
      height: new BigNumber(0),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)

    t.expectRect(result.assigned.fixed, {
      x: 0,
      y: 0,
      width: POSITION_EPSILON,
      height: POSITION_EPSILON,
    })
    t.expectRect(result.assigned.auto, {
      x: 0,
      y: POSITION_EPSILON,
      width: POSITION_EPSILON,
      height: POSITION_EPSILON,
    })
    expect(result.assigned.fixed.height.eq(POSITION_EPSILON)).toBe(true)
    expect(result.assigned.auto.height.eq(POSITION_EPSILON)).toBe(true)
  })

  it('uses the requested fixed gap without changing the bounds', () => {
    const layout = d.verticalLayout({ gap: 7 })
    const children = [
      d.panel({
        id: 'panel',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const ownerBounds: RectSchema = {
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)

    expect(result.data.computedLayoutGap.toNumber()).toBe(7)
    t.expectRect(result.assigned.panel, { x: 0, y: 0, width: 10, height: 20 })
  })

  it('returns zero auto gap without children', () => {
    const result = new VerticalLayoutCalculator(d.verticalLayout({ autoGap: true }), []).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    expect(result.data.computedLayoutGap.isZero()).toBe(true)
    expect(result.assigned).toEqual({})
    expect(result.computed).toEqual({})
  })

  it('returns zero auto gap with one fixed child', () => {
    const layout = d.verticalLayout({ autoGap: true })
    const children = [
      d.panel({
        id: 'panel',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const result = new VerticalLayoutCalculator(layout, children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    expect(result.data.computedLayoutGap.isZero()).toBe(true)
    t.expectRect(result.assigned.panel, { x: 0, y: 0, width: 10, height: 20 })
  })

  it('distributes remaining space as auto gap between fixed children', () => {
    const layout = d.verticalLayout({ autoGap: true })
    const children = [
      d.panel({
        id: 'first',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'second',
        width: 20,
        height: 30,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const result = new VerticalLayoutCalculator(layout, children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    expect(result.data.computedLayoutGap.toNumber()).toBe(50)
    t.expectRect(result.assigned.first, { x: 0, y: 0, width: 10, height: 20 })
    t.expectRect(result.assigned.second, { x: 0, y: 70, width: 20, height: 30 })
  })

  it('counts auto children and gaps in the auto gap divisor', () => {
    const layout = d.verticalLayout({ autoGap: true })
    const children = [
      d.panel({
        id: 'fixed',
        width: 10,
        height: 20,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'auto',
        width: 20,
        autoHeight: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const result = new VerticalLayoutCalculator(layout, children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    expect(result.data.computedLayoutGap.toNumber()).toBe(40)
    t.expectRect(result.assigned.fixed, { x: 0, y: 0, width: 10, height: 20 })
    t.expectRect(result.assigned.auto, { x: 0, y: 60, width: 20, height: 40 })
  })

  it('returns the full main size as auto gap for a single auto child', () => {
    const layout = d.verticalLayout({ autoGap: true })
    const children = [
      d.panel({
        id: 'auto',
        width: 20,
        autoHeight: true,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const result = new VerticalLayoutCalculator(layout, children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    expect(result.data.computedLayoutGap.toNumber()).toBe(100)
    t.expectRect(result.assigned.auto, { x: 0, y: 0, width: 20, height: 100 })
  })

  it('uses the default middle vertical placement when placement is missing', () => {
    const layout = d.verticalLayout()
    const children = [d.panel({ id: 'panel', width: 20, height: 10 })]
    const result = new VerticalLayoutCalculator(layout, children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    t.expectRect(result.assigned.panel, { x: 20, y: 0, width: 20, height: 10 })
    expect(children[0].placement).toBeUndefined()
  })

  it('fills a missing anchor from the default vertical placement', () => {
    const children = [
      d.panel({
        id: 'panel',
        width: 20,
        height: 10,
        placement: { type: 'vertical-placement' },
      }),
    ]
    const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    t.expectRect(result.assigned.panel, { x: 20, y: 0, width: 20, height: 10 })
    expect(children[0].placement).toEqual({ type: 'vertical-placement' })
  })

  it('uses an explicit vertical anchor instead of the default', () => {
    const children = [
      d.panel({
        id: 'panel',
        width: 20,
        height: 10,
        placement: d.verticalPlacement({ anchor: 'end' }),
      }),
    ]
    const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(60),
      height: new BigNumber(100),
    })

    t.expectRect(result.assigned.panel, { x: 40, y: 0, width: 20, height: 10 })
  })

  it('stretches panels and clamps compression to the stretch minimum', () => {
    const layout = d.verticalLayout()
    const children = [
      d.panel({
        id: 'flexible',
        width: 20,
        height: 30,
        topStretch: -5,
        bottomStretch: 10,
        rightStretch: 5,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
      d.panel({
        id: 'compressed',
        width: 10,
        height: 20,
        topStretch: -100,
        leftStretch: -100,
        placement: d.verticalPlacement({ anchor: 'start' }),
      }),
    ]
    const snapshot = structuredClone(children)
    const ownerBounds: RectSchema = {
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(100),
      height: new BigNumber(80),
    }
    const result = new VerticalLayoutCalculator(layout, children).calculate(ownerBounds)

    t.expectRect(result.assigned.flexible, { x: 10, y: 20, width: 20, height: 30 })
    t.expectRect(result.computed.flexible, { x: 10, y: 25, width: 25, height: 35 })
    t.expectRect(result.assigned.compressed, { x: 10, y: 50, width: 10, height: 20 })
    t.expectRect(result.computed.compressed, {
      x: 20 - POSITION_EPSILON,
      y: 70 - POSITION_EPSILON,
      width: POSITION_EPSILON,
      height: POSITION_EPSILON,
    })
    expect(result.computed.compressed.width.eq(POSITION_EPSILON)).toBe(true)
    expect(result.computed.compressed.height.eq(POSITION_EPSILON)).toBe(true)
    expect(children).toEqual(snapshot)
    expect(children[1].topStretch).toBe(-100)
    expect(children[1].leftStretch).toBe(-100)
  })

  it('throws for a pocket child', () => {
    expect(() =>
      new VerticalLayoutCalculator(d.verticalLayout(), [d.tPocket({ id: 'pocket' })]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(60),
        height: new BigNumber(100),
      }),
    ).toThrow('Unsupported child component type: t-pocket')
  })

  it('throws for a hole child', () => {
    expect(() =>
      new VerticalLayoutCalculator(d.verticalLayout(), [d.hole({ id: 'hole' })]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(60),
        height: new BigNumber(100),
      }),
    ).toThrow('Unsupported child component type: hole')
  })

  it('throws for a mismatched placement type', () => {
    const children = [
      d.panel({
        id: 'wrong',
        width: 20,
        height: 10,
        placement: { type: 'horizontal-placement', anchor: 'middle' },
      }),
    ]
    expect(() =>
      new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(60),
        height: new BigNumber(100),
      }),
    ).toThrow("Expected type='vertical-placement', but was 'horizontal-placement'.")
  })

  const verticalSpaceDistributionCases: SpaceDistributionTestCase[] = [
    { name: 'empty layout', fixedSizes: [], autoCount: 0, autoGap: true, gap: 30, expectedGap: 0, expectedAutoSize: 0 },
    {
      name: 'manual gaps and fixed children',
      fixedSizes: [20, 30],
      autoCount: 0,
      autoGap: false,
      gap: 10,
      expectedGap: 10,
      expectedAutoSize: 0,
    },
    {
      name: 'one auto child and one auto gap',
      fixedSizes: [20],
      autoCount: 1,
      autoGap: true,
      gap: 0,
      expectedGap: 40,
      expectedAutoSize: 40,
    },
    {
      name: 'several auto children and gaps',
      fixedSizes: [20],
      autoCount: 2,
      autoGap: true,
      gap: 0,
      expectedGap: 20,
      expectedAutoSize: 20,
    },
    {
      name: 'one oversized fixed child',
      fixedSizes: [120],
      autoCount: 2,
      autoGap: true,
      gap: 0,
      expectedGap: 0,
      expectedAutoSize: 0,
    },
    {
      name: 'several fixed children overflowing together',
      fixedSizes: [70, 70],
      autoCount: 1,
      autoGap: false,
      gap: 10,
      expectedGap: 10,
      expectedAutoSize: 0,
    },
    {
      name: 'exactly full fixed space',
      fixedSizes: [100],
      autoCount: 1,
      autoGap: false,
      gap: 0,
      expectedGap: 0,
      expectedAutoSize: 0,
    },
    {
      name: 'manual gaps consuming all remaining space',
      fixedSizes: [20],
      autoCount: 1,
      autoGap: false,
      gap: 80,
      expectedGap: 80,
      expectedAutoSize: 0,
    },
    {
      name: 'manual gaps exceeding the parent',
      fixedSizes: [20],
      autoCount: 2,
      autoGap: false,
      gap: 100,
      expectedGap: 100,
      expectedAutoSize: 0,
    },
    {
      name: 'shared space after manual gaps',
      fixedSizes: [20],
      autoCount: 2,
      autoGap: false,
      gap: 10,
      expectedGap: 10,
      expectedAutoSize: 30,
    },
    {
      name: 'auto children filling without gaps',
      fixedSizes: [],
      autoCount: 2,
      autoGap: false,
      gap: 0,
      expectedGap: 0,
      expectedAutoSize: 50,
    },
    {
      name: 'fixed children sharing the auto gap',
      fixedSizes: [20, 30],
      autoCount: 0,
      autoGap: true,
      gap: 0,
      expectedGap: 50,
      expectedAutoSize: 0,
    },
  ]

  const verticalOverflowGapCases = [
    {
      name: 'fixed overflow',
      sizes: [70, 50],
      autoGap: false,
      gap: 10,
      computedGap: 10,
      starts: [0, 80],
      remaining: -30,
    },
    {
      name: 'fill child',
      sizes: [20, 'auto'],
      autoGap: false,
      gap: 10,
      computedGap: 10,
      starts: [0, 30],
      remaining: 0,
    },
    {
      name: 'fill gap',
      sizes: [20, 30],
      autoGap: true,
      gap: 10,
      computedGap: 50,
      starts: [0, 70],
      remaining: 0,
    },
    {
      name: 'fill child and gap',
      sizes: [20, 'auto'],
      autoGap: true,
      gap: 10,
      computedGap: 40,
      starts: [0, 60],
      remaining: 0,
    },
    {
      name: 'minimum-sized fill child after overflow',
      sizes: [120, 'auto'],
      autoGap: false,
      gap: 10,
      computedGap: 10,
      starts: [0, 130],
      remaining: -30 - POSITION_EPSILON,
    },
    {
      name: 'one fixed child with fill gap',
      sizes: [20],
      autoGap: true,
      gap: 10,
      computedGap: 0,
      starts: [0],
      remaining: 80,
    },
    {
      name: 'one fixed child with fixed gap',
      sizes: [20],
      autoGap: false,
      gap: 10,
      computedGap: 10,
      starts: [0],
      remaining: 80,
    },
    {
      name: 'no children',
      sizes: [],
      autoGap: true,
      gap: 10,
      computedGap: 0,
      starts: [],
      remaining: 100,
    },
  ]

  const verticalOpposingStretchCases: OpposingStretchTestCase[] = [
    {
      first: -80,
      second: -20,
      adjustedFirst: -80 + POSITION_EPSILON,
      adjustedSecond: -20,
      firstMinimum: -80 + POSITION_EPSILON,
      secondMinimum: -50 + POSITION_EPSILON / 2,
      expectedSize: POSITION_EPSILON,
    },
    {
      first: -80,
      second: -30,
      adjustedFirst: -70 + POSITION_EPSILON,
      adjustedSecond: -30,
      firstMinimum: -70 + POSITION_EPSILON,
      secondMinimum: -50 + POSITION_EPSILON / 2,
      expectedSize: POSITION_EPSILON,
    },
    {
      first: -30,
      second: -80,
      adjustedFirst: -30,
      adjustedSecond: -70 + POSITION_EPSILON,
      firstMinimum: -50 + POSITION_EPSILON / 2,
      secondMinimum: -70 + POSITION_EPSILON,
      expectedSize: POSITION_EPSILON,
    },
    {
      first: -80,
      second: -80,
      adjustedFirst: -50 + POSITION_EPSILON / 2,
      adjustedSecond: -50 + POSITION_EPSILON / 2,
      firstMinimum: -50 + POSITION_EPSILON / 2,
      secondMinimum: -50 + POSITION_EPSILON / 2,
      expectedSize: POSITION_EPSILON,
    },
    {
      first: -120,
      second: 0,
      adjustedFirst: -100 + POSITION_EPSILON,
      adjustedSecond: 0,
      firstMinimum: -100 + POSITION_EPSILON,
      secondMinimum: -50 + POSITION_EPSILON / 2,
      expectedSize: POSITION_EPSILON,
    },
    {
      first: 30,
      second: -120,
      adjustedFirst: 30,
      adjustedSecond: -120,
      firstMinimum: -50 + POSITION_EPSILON / 2,
      secondMinimum: -130 + POSITION_EPSILON,
      expectedSize: 10,
    },
    {
      first: 30,
      second: -140,
      adjustedFirst: 30,
      adjustedSecond: -130 + POSITION_EPSILON,
      firstMinimum: -50 + POSITION_EPSILON / 2,
      secondMinimum: -130 + POSITION_EPSILON,
      expectedSize: POSITION_EPSILON,
    },
    {
      first: 30,
      second: 40,
      adjustedFirst: 30,
      adjustedSecond: 40,
      firstMinimum: -140 + POSITION_EPSILON,
      secondMinimum: -130 + POSITION_EPSILON,
      expectedSize: 170,
    },
  ]

  describe('space distribution cases', () => {
    it.each<SpaceDistributionTestCase>(verticalSpaceDistributionCases)(
      '$name',
      ({ fixedSizes, autoCount, autoGap, gap, expectedGap, expectedAutoSize }) => {
        const fixed = fixedSizes.map((size, index) =>
          d.panel({
            id: `fixed-${index}`,
            width: 60,
            height: size,
            autoWidth: false,
            autoHeight: false,
            placement: d.verticalPlacement({ anchor: 'start' }),
          }),
        )
        const automatic = Array.from({ length: autoCount }, (_, index) =>
          d.panel({
            id: `auto-${index}`,
            width: 60,
            height: 0,
            autoWidth: false,
            autoHeight: true,
            placement: d.verticalPlacement({ anchor: 'start' }),
          }),
        )
        const children = [...fixed, ...automatic]
        const result = new VerticalLayoutCalculator(d.verticalLayout({ gap, autoGap }), children).calculate({
          x: new BigNumber(0),
          y: new BigNumber(0),
          width: new BigNumber(60),
          height: new BigNumber(100),
        })

        expect(result.data.computedLayoutGap.toNumber()).toBe(expectedGap)
        expect(Object.keys(result.assigned)).toEqual(children.map((child) => child.id))
        let position = 0
        children.forEach((child, index) => {
          const size = index < fixed.length ? fixedSizes[index] : Math.max(expectedAutoSize, POSITION_EPSILON)
          t.expectRect(result.assigned[child.id], { x: 0, y: position, width: 60, height: size })
          t.expectSameRect(result.computed[child.id], result.assigned[child.id])
          position += size + expectedGap
        })
      },
    )
  })

  describe.each(['start', 'middle', 'end'] as const)('vertical overflow and gap with %s alignment', (anchor) => {
    it.each(verticalOverflowGapCases)('$name', ({ sizes, autoGap, gap, computedGap, starts, remaining }) => {
      const children = sizes.map((size, index) =>
        d.panel({
          id: `child-${index}`,
          width: typeof size === 'number' ? size : 0,
          height: typeof size === 'number' ? size : 0,
          autoWidth: size === 'auto',
          autoHeight: size === 'auto',
        }),
      )
      const result = new VerticalLayoutCalculator(d.verticalLayout({ gap, autoGap, anchor }), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })
      const positionFactor = anchor === 'start' ? 0 : anchor === 'middle' ? 0.5 : 1

      expect(result.data.computedLayoutGap.toNumber()).toBe(computedGap)
      children.forEach((child, index) => {
        expect(result.assigned[child.id].y.toNumber()).toBeCloseTo(starts[index] + remaining * positionFactor, 12)
        expect(result.computed[child.id].y.toNumber()).toBeCloseTo(starts[index] + remaining * positionFactor, 12)
      })
    })
  })

  describe('gap, overflow, and stretch cases', () => {
    it('shares auto gap between two auto children', () => {
      const children = ['first', 'second'].map((id) =>
        d.panel({
          id,
          width: 0,
          height: 0,
          autoWidth: true,
          autoHeight: true,
          placement: d.verticalPlacement({ anchor: 'start' }),
        }),
      )
      const result = new VerticalLayoutCalculator(d.verticalLayout({ autoGap: true }), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(40),
        height: new BigNumber(90),
      })

      expect(result.data.computedLayoutGap.toNumber()).toBe(30)
      t.expectRect(result.assigned.first, { x: 0, y: 0, width: 40, height: 30 })
      t.expectRect(result.assigned.second, { x: 0, y: 60, width: 40, height: 30 })
    })

    it.each([
      { name: 'empty layout with fixed gap', autoGap: false, expectedGap: 10, autoChild: false },
      { name: 'empty layout with auto gap', autoGap: true, expectedGap: 0, autoChild: false },
      { name: 'single auto child with fixed gap', autoGap: false, expectedGap: 10, autoChild: true },
      { name: 'single auto child with auto gap', autoGap: true, expectedGap: 100, autoChild: true },
    ])('$name', ({ autoGap, expectedGap, autoChild }) => {
      const children = autoChild
        ? [
            d.panel({
              id: 'child',
              width: 0,
              height: 0,
              autoWidth: true,
              autoHeight: true,
            }),
          ]
        : []
      const result = new VerticalLayoutCalculator(d.verticalLayout({ gap: 10, autoGap }), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(60),
        height: new BigNumber(100),
      })

      expect(result.data.computedLayoutGap.toNumber()).toBe(expectedGap)
      if (autoChild) {
        t.expectRect(result.assigned.child, { x: 0, y: 0, width: 60, height: 100 })
      } else {
        expect(result.assigned).toEqual({})
      }
    })

    it.each(['start', 'middle', 'end'] as const)(
      'anchors an oversized fixed child at %s on the cross axis',
      (anchor) => {
        const children = [
          d.panel({
            id: 'child',
            width: 100,
            height: 130,
            autoWidth: false,
            autoHeight: false,
            placement: d.verticalPlacement({ anchor }),
          }),
        ]
        const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
          x: new BigNumber(0),
          y: new BigNumber(0),
          width: new BigNumber(60),
          height: new BigNumber(100),
        })
        const crossPosition = anchor === 'start' ? 0 : anchor === 'middle' ? -20 : -40

        t.expectRect(result.assigned.child, { x: crossPosition, y: 0, width: 100, height: 130 })
      },
    )

    it.each(['start', 'middle', 'end'] as const)('does not offset an auto-width child with %s alignment', (anchor) => {
      const children = [
        d.panel({
          id: 'child',
          width: 0,
          height: 20,
          autoWidth: true,
          autoHeight: false,
          placement: d.verticalPlacement({ anchor }),
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(60),
        height: new BigNumber(100),
      })

      t.expectRect(result.assigned.child, { x: 0, y: 0, width: 60, height: 20 })
    })

    it('preserves fixed main-axis and cross-axis sizes beyond the parent bounds', () => {
      const children = [
        d.panel({
          id: 'tall',
          width: 20,
          height: 200,
          autoWidth: false,
          autoHeight: false,
          placement: d.verticalPlacement({ anchor: 'start' }),
        }),
        d.panel({
          id: 'wide',
          width: 100,
          height: 20,
          autoWidth: false,
          autoHeight: false,
          placement: d.verticalPlacement({ anchor: 'end' }),
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(60),
        height: new BigNumber(100),
      })

      t.expectRect(result.assigned.tall, { x: 0, y: 0, width: 20, height: 200 })
      t.expectRect(result.assigned.wide, { x: -40, y: 200, width: 100, height: 20 })
    })

    it.each([
      { name: 'top', stretch: { topStretch: -10 }, expected: { x: 0, y: 10, width: 60, height: 50 } },
      { name: 'right', stretch: { rightStretch: -10 }, expected: { x: 0, y: 0, width: 50, height: 60 } },
      { name: 'bottom', stretch: { bottomStretch: -10 }, expected: { x: 0, y: 0, width: 60, height: 50 } },
      { name: 'left', stretch: { leftStretch: -10 }, expected: { x: 10, y: 0, width: 50, height: 60 } },
    ])('moves the $name edge inward with negative stretch', ({ stretch, expected }) => {
      const children = [
        d.panel({
          id: 'child',
          width: 60,
          height: 60,
          autoWidth: false,
          autoHeight: false,
          placement: d.verticalPlacement({ anchor: 'start' }),
          ...stretch,
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })

      t.expectRect(result.assigned.child, { x: 0, y: 0, width: 60, height: 60 })
      t.expectRect(result.computed.child, expected)
    })

    it.each<OpposingStretchTestCase>(verticalOpposingStretchCases)(
      'calculates geometry for opposing stretch $first / $second',
      ({ first, second, adjustedFirst, expectedSize }) => {
        const children = [
          d.panel({
            id: 'child',
            width: 60,
            height: 100,
            autoWidth: false,
            autoHeight: false,
            topStretch: first,
            bottomStretch: second,
            placement: d.verticalPlacement({ anchor: 'start' }),
          }),
          d.panel({
            id: 'sibling',
            width: 20,
            height: 20,
            autoWidth: false,
            autoHeight: false,
            placement: d.verticalPlacement({ anchor: 'start' }),
          }),
        ]
        const result = new VerticalLayoutCalculator(d.verticalLayout({ gap: 10 }), children).calculate({
          x: new BigNumber(0),
          y: new BigNumber(0),
          width: new BigNumber(200),
          height: new BigNumber(200),
        })

        t.expectRect(result.assigned.child, { x: 0, y: 0, width: 60, height: 100 })
        t.expectRect(result.computed.child, {
          x: 0,
          y: -adjustedFirst,
          width: 60,
          height: expectedSize,
        })
        t.expectRect(result.assigned.sibling, { x: 0, y: 110, width: 20, height: 20 })
        t.expectSameRect(result.computed.sibling, result.assigned.sibling)
      },
    )

    it.each([
      { name: 'zero size compressed', size: 0, stretch: -100, expectedSize: POSITION_EPSILON, inset: 0 },
      {
        name: 'half millimeter compressed',
        size: 0.5,
        stretch: -100,
        expectedSize: POSITION_EPSILON,
        inset: 0.25 - POSITION_EPSILON / 2,
      },
      {
        name: 'one millimeter compressed',
        size: 1,
        stretch: -100,
        expectedSize: POSITION_EPSILON,
        inset: 0.5 - POSITION_EPSILON / 2,
      },
      {
        name: 'ten millimeter compressed',
        size: 10,
        stretch: -100,
        expectedSize: POSITION_EPSILON,
        inset: 5 - POSITION_EPSILON / 2,
      },
      {
        name: 'zero size extended',
        size: 0,
        stretch: 5,
        expectedSize: 10 + POSITION_EPSILON,
        inset: -5,
      },
      { name: 'ten millimeter unchanged', size: 10, stretch: 0, expectedSize: 10, inset: 0 },
      { name: 'ten millimeter stretched', size: 10, stretch: 100, expectedSize: 210, inset: -100 },
    ])('applies stretch $stretch to a $size mm child: $name', ({ size, stretch, expectedSize, inset }) => {
      const assignedSize = Math.max(size, POSITION_EPSILON)
      const children = [
        d.panel({
          id: 'child',
          width: size,
          height: size,
          autoWidth: false,
          autoHeight: false,
          topStretch: stretch,
          rightStretch: stretch,
          bottomStretch: stretch,
          leftStretch: stretch,
          placement: d.verticalPlacement({ anchor: 'start' }),
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })

      t.expectRect(result.assigned.child, { x: 0, y: 0, width: assignedSize, height: assignedSize })
      t.expectRect(result.computed.child, { x: inset, y: inset, width: expectedSize, height: expectedSize })
    })

    it('allows positive horizontal stretch beyond the parent bounds', () => {
      const children = [
        d.panel({
          id: 'child',
          width: 60,
          height: 60,
          autoWidth: false,
          autoHeight: false,
          leftStretch: 100,
          rightStretch: 100,
          placement: d.verticalPlacement({ anchor: 'middle' }),
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })

      t.expectRect(result.assigned.child, { x: 20, y: 0, width: 60, height: 60 })
      t.expectRect(result.computed.child, { x: -80, y: 0, width: 260, height: 60 })
    })

    it('uses separate width and height limits for uniform compression', () => {
      const children = [
        d.panel({
          id: 'child',
          width: 100,
          height: 60,
          autoWidth: false,
          autoHeight: false,
          leftStretch: -80,
          rightStretch: -80,
          topStretch: -80,
          bottomStretch: -80,
          placement: d.verticalPlacement({ anchor: 'start' }),
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(200),
        height: new BigNumber(200),
      })

      t.expectRect(result.computed.child, {
        x: 50 - POSITION_EPSILON / 2,
        y: 30 - POSITION_EPSILON / 2,
        width: POSITION_EPSILON,
        height: POSITION_EPSILON,
      })
      expect(result.computed.child.width.eq(POSITION_EPSILON)).toBe(true)
      expect(result.computed.child.height.eq(POSITION_EPSILON)).toBe(true)
    })

    it('applies asymmetric stretch after alignment without moving siblings', () => {
      const children = [
        d.panel({
          id: 'child',
          width: 40,
          height: 40,
          autoWidth: false,
          autoHeight: false,
          leftStretch: 7,
          rightStretch: -3,
          topStretch: -4,
          bottomStretch: 6,
          placement: d.verticalPlacement({ anchor: 'middle' }),
        }),
        d.panel({
          id: 'sibling',
          width: 20,
          height: 20,
          autoWidth: false,
          autoHeight: false,
          placement: d.verticalPlacement({ anchor: 'middle' }),
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout({ gap: 10 }), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })

      t.expectRect(result.assigned.child, { x: 30, y: 0, width: 40, height: 40 })
      t.expectRect(result.computed.child, { x: 23, y: 4, width: 44, height: 42 })
      t.expectRect(result.assigned.sibling, { x: 40, y: 50, width: 20, height: 20 })
      t.expectSameRect(result.computed.sibling, result.assigned.sibling)
    })

    it.each(['start', 'middle', 'end'] as const)(
      'applies stretch after aligning children for the %s main anchor',
      (anchor) => {
        const children = [
          d.panel({
            id: 'a',
            width: 20,
            height: 20,
            autoWidth: false,
            autoHeight: false,
            leftStretch: 5,
            rightStretch: 7,
            topStretch: 5,
            bottomStretch: 7,
            placement: d.verticalPlacement({ anchor: 'middle' }),
          }),
          d.panel({
            id: 'b',
            width: 30,
            height: 30,
            autoWidth: false,
            autoHeight: false,
            placement: d.verticalPlacement({ anchor: 'middle' }),
          }),
        ]
        const result = new VerticalLayoutCalculator(d.verticalLayout({ gap: 10, anchor }), children).calculate({
          x: new BigNumber(0),
          y: new BigNumber(0),
          width: new BigNumber(100),
          height: new BigNumber(100),
        })
        const positionFactor = anchor === 'start' ? 0 : anchor === 'middle' ? 0.5 : 1

        t.expectRect(result.assigned.a, { x: 40, y: 40 * positionFactor, width: 20, height: 20 })
        t.expectRect(result.computed.a, {
          x: 35,
          y: 40 * positionFactor - 5,
          width: 32,
          height: 32,
        })
        t.expectRect(result.computed.b, {
          x: 35,
          y: 40 * positionFactor + 30,
          width: 30,
          height: 30,
        })
      },
    )
  })

  describe('auto gap and auto child cases', () => {
    it('uses the manual gap when sizing an auto-sized child', () => {
      const children = [
        d.panel({
          id: 'fixed',
          width: 0,
          height: 20,
          autoWidth: true,
          autoHeight: false,
        }),
        d.panel({
          id: 'auto',
          width: 0,
          height: 0,
          autoWidth: true,
          autoHeight: true,
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout({ gap: 10 }), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(40),
        height: new BigNumber(100),
      })

      expect(result.data.computedLayoutGap.toNumber()).toBe(10)
      t.expectRect(result.assigned.fixed, { x: 0, y: 0, width: 40, height: 20 })
      t.expectRect(result.assigned.auto, { x: 0, y: 30, width: 40, height: 70 })
    })

    it('shares automatic space between a fixed child, an auto child, and the gap', () => {
      const children = [
        d.panel({
          id: 'fixed',
          width: 0,
          height: 20,
          autoWidth: true,
          autoHeight: false,
        }),
        d.panel({
          id: 'auto',
          width: 0,
          height: 0,
          autoWidth: true,
          autoHeight: true,
        }),
      ]
      const result = new VerticalLayoutCalculator(d.verticalLayout({ autoGap: true }), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(40),
        height: new BigNumber(100),
      })

      expect(result.data.computedLayoutGap.toNumber()).toBe(40)
      t.expectRect(result.assigned.fixed, { x: 0, y: 0, width: 40, height: 20 })
      t.expectRect(result.assigned.auto, { x: 0, y: 60, width: 40, height: 40 })
    })
  })
})
