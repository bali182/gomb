import { describe, expect, it } from 'vitest'
import { has } from './has'

describe('has', () => {
  const prototype = { inherited: 'value' }
  const record = Object.create(prototype) as Record<string, unknown>
  record.own = 'value'
  record.presentUndefined = undefined

  it('returns true for an own property', () => {
    expect(has(record, 'own')).toBe(true)
  })

  it('returns true for an own property whose value is undefined', () => {
    expect(has(record, 'presentUndefined')).toBe(true)
  })

  it('returns false for a missing property', () => {
    expect(has(record, 'missing')).toBe(false)
  })

  it('returns false for an inherited property', () => {
    expect(has(record, 'inherited')).toBe(false)
  })

  it.each([null, undefined])('returns false for %j', (value) => {
    expect(has(value as unknown as Record<string, unknown>, 'key')).toBe(false)
  })
})
