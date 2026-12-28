import { describe, expect, it } from 'vitest'
import { getOppositeFace } from './face'

describe('getOppositeFace', () => {
  it('returns back for front', () => {
    expect(getOppositeFace('front')).toBe('back')
  })

  it('returns front for back', () => {
    expect(getOppositeFace('back')).toBe('front')
  })
})
