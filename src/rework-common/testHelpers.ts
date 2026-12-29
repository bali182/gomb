import { expect } from 'vitest'

import type { RectSchema } from './schemas/geometry'

export type ExpectedRectSchema = {
  x: number
  y: number
  width: number
  height: number
}

export const t = {
  expectRect: (actual: RectSchema, expected: ExpectedRectSchema): void => {
    expect(actual.x.toNumber()).toBeCloseTo(expected.x, 10)
    expect(actual.y.toNumber()).toBeCloseTo(expected.y, 10)
    expect(actual.width.toNumber()).toBeCloseTo(expected.width, 10)
    expect(actual.height.toNumber()).toBeCloseTo(expected.height, 10)
  },
  expectSameRect: (actual: RectSchema, expected: RectSchema): void => {
    expect(actual.x.eq(expected.x)).toBe(true)
    expect(actual.y.eq(expected.y)).toBe(true)
    expect(actual.width.eq(expected.width)).toBe(true)
    expect(actual.height.eq(expected.height)).toBe(true)
  },
}
