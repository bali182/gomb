import { describe, expect, it } from 'vitest'
import { isDefined } from './isDefined'

describe('isDefined', () => {
  it.each([{}, [], 'value', '', 0, false, NaN])('returns true for %j', (value) => {
    expect(isDefined(value)).toBe(true)
  })

  it.each([null, undefined])('returns false for %j', (value) => {
    expect(isDefined(value)).toBe(false)
  })
})
