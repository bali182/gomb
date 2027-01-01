import { describe, expect, it } from 'vitest'
import { isRecord } from './isRecord'

describe('isRecord', () => {
  it.each([{}, { key: 'value' }, Object.create(null)])('returns true for %j', (value) => {
    expect(isRecord(value)).toBe(true)
  })

  it.each([null, undefined, [], ['value'], 'value', 0, false, () => 'value'])('returns false for %j', (value) => {
    expect(isRecord(value)).toBe(false)
  })
})
