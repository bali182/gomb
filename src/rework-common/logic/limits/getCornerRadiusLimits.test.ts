import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import { d } from '../../testData'
import { getCornerRadiusLimits } from './getCornerRadiusLimits'

describe('getCornerRadiusLimits', () => {
  it('limits only radii above the guaranteed radius when adjacent corners share an edge', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 100, height: 60 }),
      cornerRadius: d.cornerRadius({ topLeft: 60, topRight: 50 }),
    })

    expect(limits.topLeftRadius?.max?.value.toNumber()).toBe(50)
    expect(limits.topRightRadius?.max?.value.toNumber()).toBe(50)
    expect(limits.topLeftRadius?.max?.reason).toBe('corner-radii-share-edge')
    expect(limits.topLeftRadius?.max?.severity).toBe('warning')
  })

  it('shares an edge equally when both adjacent radii exceed the guaranteed radius', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 100, height: 60 }),
      cornerRadius: d.cornerRadius({ topLeft: 80, topRight: 60 }),
    })

    expect(limits.topLeftRadius?.max?.value.toNumber()).toBe(50)
    expect(limits.topRightRadius?.max?.value.toNumber()).toBe(50)
  })

  it('uses the stricter cap when a corner is limited by both adjacent edges', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 100, height: 60 }),
      cornerRadius: d.cornerRadius({ topLeft: 80, topRight: 50, bottomLeft: 5 }),
    })

    expect(limits.topLeftRadius?.max?.value.toNumber()).toBe(50)
  })

  it('reports the edge-length reason when the adjacent radius is zero', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 100, height: 60 }),
      cornerRadius: d.cornerRadius(),
    })

    expect(limits.topLeftRadius?.max).toEqual({
      value: new BigNumber(60),
      reason: 'corner-radius-exceeds-edge-length',
      severity: 'warning',
    })
  })

  it('allows a radius above the guaranteed radius when its neighbours leave room', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 120, height: 100 }),
      cornerRadius: d.cornerRadius({ topLeft: 70, topRight: 5, bottomLeft: 5 }),
    })

    expect(limits.topLeftRadius?.min).toBeUndefined()
    expect(limits.topLeftRadius?.max?.value.toNumber()).toBe(95)
  })

  it('allows a radius that exactly fills the edge space left by its neighbour', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 100, height: 100 }),
      cornerRadius: d.cornerRadius({ topLeft: 70, topRight: 30 }),
    })

    expect(limits.topLeftRadius?.max?.value.toNumber()).toBe(70)
  })

  it('applies parent minima to every touching corner before calculating edge maxima', () => {
    const boundingRect = d.rect({ width: 100, height: 100 })
    const parentCornerRadius = d.cornerRadius({ topLeft: 40, topRight: 40, bottomLeft: 40, bottomRight: 40 })
    const limits = getCornerRadiusLimits({
      boundingRect,
      cornerRadius: d.cornerRadius(),
      parentBoundingRect: boundingRect,
      parentCornerRadius,
    })

    for (const field of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] as const) {
      expect(limits[field]).toEqual({
        min: { value: new BigNumber(40), reason: 'parent-corner-radius', severity: 'info' },
        max: { value: new BigNumber(60), reason: 'corner-radii-share-edge', severity: 'warning' },
      })
    }
  })

  it('discards an inherited minimum that does not fit the geometry', () => {
    const boundingRect = d.rect({ width: 100, height: 60 })
    const limits = getCornerRadiusLimits({
      boundingRect,
      cornerRadius: d.cornerRadius(),
      parentBoundingRect: boundingRect,
      parentCornerRadius: d.cornerRadius({ topLeft: 60, topRight: 50 }),
    })

    expect(limits.topLeftRadius?.min).toBeUndefined()
    expect(limits.topLeftRadius?.max?.value.toNumber()).toBe(50)
    expect(limits.topRightRadius?.min?.value.toNumber()).toBe(50)
    expect(limits.topRightRadius?.max?.value.toNumber()).toBe(60)
  })

  it('does not apply parent radii to corners that do not touch the parent', () => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width: 100, height: 60 }),
      cornerRadius: d.cornerRadius({ topLeft: 20 }),
      parentBoundingRect: d.rect({ x: 10, y: 10, width: 200, height: 200 }),
      parentCornerRadius: d.cornerRadius({ topLeft: 60, topRight: 60, bottomLeft: 60, bottomRight: 60 }),
    })

    expect(limits.topLeftRadius?.min).toBeUndefined()
    expect(limits.topRightRadius?.min).toBeUndefined()
    expect(limits.bottomLeftRadius?.min).toBeUndefined()
    expect(limits.bottomRightRadius?.min).toBeUndefined()
  })

  it.each([
    { width: 0, height: 60 },
    { width: -10, height: 60 },
    { width: 60, height: 0 },
    { width: 60, height: -10 },
  ])('does not produce a negative maximum for a $width by $height rect', ({ width, height }) => {
    const limits = getCornerRadiusLimits({
      boundingRect: d.rect({ width, height }),
      cornerRadius: d.cornerRadius({ topLeft: 10, topRight: 10, bottomLeft: 10, bottomRight: 10 }),
    })

    for (const field of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] as const) {
      expect(limits[field]?.max?.value.toNumber()).toBe(0)
    }
  })

  it('keeps the corner radii and bounds unchanged', () => {
    const boundingRect = d.rect({ x: 5, y: 7, width: 100, height: 60 })
    const cornerRadius = d.cornerRadius({ topLeft: 20, topRight: 30, bottomLeft: 40, bottomRight: 50 })
    const parentBoundingRect = d.rect({ x: 5, y: 7, width: 100, height: 60 })
    const parentCornerRadius = d.cornerRadius({ topLeft: 5, topRight: 6, bottomLeft: 7, bottomRight: 8 })
    const before = JSON.stringify({ boundingRect, cornerRadius, parentBoundingRect, parentCornerRadius })

    getCornerRadiusLimits({ boundingRect, cornerRadius, parentBoundingRect, parentCornerRadius })

    expect(JSON.stringify({ boundingRect, cornerRadius, parentBoundingRect, parentCornerRadius })).toBe(before)
  })
})
