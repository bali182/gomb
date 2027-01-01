import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { HoleAccessor } from './HoleAccessor'
import { OptionalHoleAccessor } from './OptionalHoleAccessor'

describe('HoleAccessor', () => {
  const first = d.hole({ id: 'first', name: 'Shared' })
  const second = d.hole({ id: 'second', name: 'Shared' })
  const optional = new OptionalHoleAccessor(d.assembly({ id: 'assembly', holes: [first, second] }))
  const accessor = new HoleAccessor(optional, { type: 'assembly', id: 'assembly' })

  describe('byId', () => {
    it('returns the matching hole', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('throws for a missing hole', () => {
      expect(() => accessor.byId('missing')).toThrow()
    })
  })

  describe('names', () => {
    it('returns the unique hole names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })
  })

  it('works with all public methods detached', () => {
    const { byId, names } = accessor
    expect(() => {
      byId('first')
      names()
    }).not.toThrow()
  })
})
