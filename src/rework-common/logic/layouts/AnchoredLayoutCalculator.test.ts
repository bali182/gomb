import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { POSITION_EPSILON } from '../../constants/layout'
import type { AnchorSchema } from '../../schemas/common'
import type { RectSchema } from '../../schemas/geometry'
import type { AnchoredPlacementSchema } from '../../schemas/placements'
import { d } from '../../testData'
import { t } from '../../testHelpers'
import { AnchoredLayoutCalculator } from './AnchoredLayoutCalculator'

const anchoredPlacementCases: {
  placement: AnchoredPlacementSchema
  expectedX: number
  expectedY: number
}[] = [
  { placement: d.anchoredPlacement(), expectedX: 45, expectedY: 50 },
  { placement: d.anchoredPlacement({ xAnchor: 'start' }), expectedX: 10, expectedY: 50 },
  { placement: d.anchoredPlacement({ yAnchor: 'end' }), expectedX: 45, expectedY: 80 },
  { placement: d.anchoredPlacement({ xOffset: 5 }), expectedX: 50, expectedY: 50 },
  { placement: d.anchoredPlacement({ yOffset: -7 }), expectedX: 45, expectedY: 43 },
]

const getAxisStart = (
  anchor: AnchorSchema,
  ownerStart: number,
  ownerLength: number,
  elementLength: number,
  offset: number,
): number => {
  switch (anchor) {
    case 'start':
      return ownerStart + offset
    case 'middle':
      return ownerStart + ownerLength / 2 + offset - elementLength / 2
    case 'end':
      return ownerStart + ownerLength - offset - elementLength
  }
}

describe('AnchoredLayoutCalculator', () => {
  describe.each<AnchorSchema>(['start', 'middle', 'end'])('x anchor %s', (xAnchor) => {
    it.each<AnchorSchema>(['start', 'middle', 'end'])('positions with y anchor %s', (yAnchor) => {
      const placement = d.anchoredPlacement({
        xAnchor,
        yAnchor,
        xOffset: 5,
        yOffset: -7,
      })
      const children = [d.panel({ id: 'panel', width: 30, height: 20, placement })]
      const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
        x: new BigNumber(10),
        y: new BigNumber(20),
        width: new BigNumber(100),
        height: new BigNumber(80),
      })

      t.expectRect(result.assigned.panel, {
        x: getAxisStart(xAnchor, 10, 100, 30, 5),
        y: getAxisStart(yAnchor, 20, 80, 20, -7),
        width: 30,
        height: 20,
      })
    })
  })

  it.each(['start', 'middle', 'end'] as const)(
    'uses identical %s anchor semantics for a Panel placement and a Hole',
    (anchor) => {
      const placement = d.anchoredPlacement({
        xAnchor: anchor,
        yAnchor: anchor,
        xOffset: 5,
        yOffset: -7,
      })
      const ownerBounds: RectSchema = {
        x: new BigNumber(10),
        y: new BigNumber(20),
        width: new BigNumber(100),
        height: new BigNumber(80),
      }
      const panel = d.panel({ id: 'panel', width: 30, height: 20, placement })
      const hole = d.hole({
        id: 'hole',
        width: 30,
        height: 20,
        placement,
        target: { type: 'component-face', id: 'panel', face: 'front' },
      })
      const panelRect = new AnchoredLayoutCalculator(d.anchoredLayout(), [panel]).calculate(ownerBounds).assigned.panel
      const holeRect = new AnchoredLayoutCalculator(d.anchoredLayout(), [hole]).calculate(ownerBounds).assigned.hole
      const expectedX = anchor === 'start' ? 15 : anchor === 'middle' ? 50 : 75
      const expectedY = anchor === 'start' ? 13 : anchor === 'middle' ? 43 : 87

      t.expectRect(panelRect, { x: expectedX, y: expectedY, width: 30, height: 20 })
      t.expectRect(holeRect, { x: expectedX, y: expectedY, width: 30, height: 20 })
      t.expectSameRect(holeRect, panelRect)
    },
  )

  it('uses owner dimensions for auto width and height', () => {
    const children = [
      d.panel({
        id: 'panel',
        width: 30,
        height: 20,
        autoWidth: true,
        autoHeight: true,
        placement: d.anchoredPlacement({
          xAnchor: 'start',
          yAnchor: 'start',
        }),
      }),
    ]
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(100),
      height: new BigNumber(80),
    })

    t.expectRect(result.assigned.panel, { x: 10, y: 20, width: 100, height: 80 })
  })

  it('clamps fixed dimensions to POSITION_EPSILON', () => {
    const children = [
      d.panel({
        id: 'panel',
        width: 0,
        height: -5,
        autoWidth: false,
        autoHeight: false,
        placement: d.anchoredPlacement({
          xAnchor: 'start',
          yAnchor: 'start',
        }),
      }),
    ]
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(100),
      height: new BigNumber(80),
    })

    t.expectRect(result.assigned.panel, {
      x: 10,
      y: 20,
      width: POSITION_EPSILON,
      height: POSITION_EPSILON,
    })
    expect(result.assigned.panel.width.eq(POSITION_EPSILON)).toBe(true)
    expect(result.assigned.panel.height.eq(POSITION_EPSILON)).toBe(true)
  })

  it('uses the default anchored placement when a Panel placement is missing', () => {
    const children = [d.panel({ id: 'panel', width: 30, height: 20 })]
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(100),
      height: new BigNumber(80),
    })

    expect(result.data).toEqual({ type: 'anchored-layout' })
    t.expectRect(result.assigned.panel, { x: 45, y: 50, width: 30, height: 20 })
    expect(children[0].placement).toBeUndefined()
  })

  it.each(anchoredPlacementCases)(
    'fills omitted anchored placement fields from defaults: $placement',
    ({ placement, expectedX, expectedY }) => {
      const children = [d.panel({ id: 'panel', width: 30, height: 20, placement })]
      const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
        x: new BigNumber(10),
        y: new BigNumber(20),
        width: new BigNumber(100),
        height: new BigNumber(80),
      })

      t.expectRect(result.assigned.panel, { x: expectedX, y: expectedY, width: 30, height: 20 })
      expect(children[0].placement).toEqual(placement)
    },
  )

  it('fills omitted Hole placement fields from defaults', () => {
    const children = [
      d.hole({
        id: 'hole',
        width: 30,
        height: 20,
        placement: { type: 'anchored-placement' },
      }),
    ]
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(10),
      y: new BigNumber(20),
      width: new BigNumber(100),
      height: new BigNumber(80),
    })

    t.expectRect(result.assigned.hole, { x: 45, y: 50, width: 30, height: 20 })
    expect(children[0].placement).toEqual({ type: 'anchored-placement' })
  })

  it('positions a Panel and a Hole independently in the same anchored layout', () => {
    const children = [
      d.panel({
        id: 'panel',
        width: 20,
        height: 10,
        placement: d.anchoredPlacement({
          xAnchor: 'start',
          yAnchor: 'start',
        }),
      }),
      d.hole({
        id: 'hole',
        width: 20,
        height: 10,
        placement: d.anchoredPlacement({
          xAnchor: 'end',
          yAnchor: 'end',
        }),
      }),
    ]
    const snapshot = structuredClone(children)
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(100),
      height: new BigNumber(100),
    })

    expect(Object.keys(result.assigned)).toEqual(['panel', 'hole'])
    t.expectRect(result.assigned.panel, { x: 0, y: 0, width: 20, height: 10 })
    t.expectRect(result.assigned.hole, { x: 80, y: 90, width: 20, height: 10 })
    for (const id of Object.keys(result.assigned)) {
      t.expectSameRect(result.computed[id], result.assigned[id])
    }
    expect(children).toEqual(snapshot)
  })

  it('stretches Panels and Holes and leaves assigned rectangles unchanged', () => {
    const children = [
      d.panel({
        id: 'panel',
        width: 30,
        height: 20,
        leftStretch: -5,
        rightStretch: 10,
        bottomStretch: 5,
        placement: d.anchoredPlacement({
          xAnchor: 'start',
          yAnchor: 'start',
        }),
      }),
      d.hole({
        id: 'hole',
        width: 30,
        height: 20,
        leftStretch: -5,
        rightStretch: 10,
        bottomStretch: 5,
        placement: d.anchoredPlacement({
          xAnchor: 'start',
          yAnchor: 'start',
        }),
      }),
    ]
    const snapshot = structuredClone(children)
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(100),
      height: new BigNumber(100),
    })

    t.expectRect(result.assigned.panel, { x: 0, y: 0, width: 30, height: 20 })
    t.expectRect(result.assigned.hole, { x: 0, y: 0, width: 30, height: 20 })
    t.expectRect(result.computed.panel, { x: 5, y: 0, width: 35, height: 25 })
    t.expectRect(result.computed.hole, { x: 5, y: 0, width: 35, height: 25 })
    expect(children).toEqual(snapshot)
  })

  it('throws for a Panel with a mismatched placement type', () => {
    const children = [
      d.panel({
        id: 'wrong',
        width: 20,
        height: 10,
        placement: { type: 'vertical-placement', anchor: 'middle' },
      }),
    ]
    expect(() =>
      new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(80),
      }),
    ).toThrow("Expected type='anchored-placement', but was 'vertical-placement'.")
  })

  it('uses the default anchored placement when a Hole placement is missing', () => {
    const children = [d.hole({ id: 'hole', width: 30, height: 20, placement: undefined })]
    const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
      x: new BigNumber(0),
      y: new BigNumber(0),
      width: new BigNumber(100),
      height: new BigNumber(80),
    })

    t.expectRect(result.assigned.hole, { x: 35, y: 30, width: 30, height: 20 })
    expect(children[0].placement).toBeUndefined()
  })

  it('throws for a Hole with a mismatched placement type at runtime', () => {
    const children = [
      d.hole({
        id: 'hole',
        placement: { type: 'horizontal-placement', anchor: 'middle' } as unknown as AnchoredPlacementSchema,
      }),
    ]
    expect(() =>
      new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(80),
      }),
    ).toThrow("Expected type='anchored-placement', but was 'horizontal-placement'.")
  })

  it('throws for a FrontPocket child', () => {
    expect(() =>
      new AnchoredLayoutCalculator(d.anchoredLayout(), [d.frontPocket({ id: 'pocket' })]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(80),
      }),
    ).toThrow('Unsupported child component type: front-pocket')
  })

  it('throws for a TPocket child', () => {
    expect(() =>
      new AnchoredLayoutCalculator(d.anchoredLayout(), [d.tPocket({ id: 'pocket' })]).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(80),
      }),
    ).toThrow('Unsupported child component type: t-pocket')
  })

  describe('anchored edge cases', () => {
    it('keeps zero manual dimensions finite under excessive compression', () => {
      const children = [
        d.panel({
          id: 'child',
          width: 0,
          height: 0,
          autoWidth: false,
          autoHeight: false,
          leftStretch: -100,
          topStretch: -100,
        }),
      ]
      const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(100),
      })

      expect(result.computed.child.width.eq(POSITION_EPSILON)).toBe(true)
      expect(result.computed.child.height.eq(POSITION_EPSILON)).toBe(true)
      expect(Number.isFinite(result.computed.child.x.toNumber())).toBe(true)
      expect(Number.isFinite(result.computed.child.y.toNumber())).toBe(true)
      expect(JSON.stringify(result)).not.toMatch(/NaN|Infinity/)
    })

    it('stretches an auto-sized child after anchoring it', () => {
      const children = [
        d.panel({
          id: 'child',
          width: 0,
          height: 0,
          autoWidth: true,
          autoHeight: true,
          rightStretch: 10,
          topStretch: 5,
          placement: d.anchoredPlacement({ xOffset: -20 }),
        }),
      ]
      const result = new AnchoredLayoutCalculator(d.anchoredLayout(), children).calculate({
        x: new BigNumber(0),
        y: new BigNumber(0),
        width: new BigNumber(100),
        height: new BigNumber(80),
      })

      t.expectRect(result.assigned.child, { x: -20, y: 0, width: 100, height: 80 })
      t.expectRect(result.computed.child, { x: -20, y: -5, width: 110, height: 85 })
    })
  })
})
