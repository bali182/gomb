import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { AssemblyAccessor } from './AssemblyAccessor'
import { accessors } from './index'

describe('accessors', () => {
  describe('assembly', () => {
    it('returns an assembly accessor for the supplied assembly', () => {
      const assembly = d.assembly({ id: 'assembly' })
      expect(accessors.assembly(assembly)).toBeInstanceOf(AssemblyAccessor)
    })

    it('returns the same accessor for the same assembly object', () => {
      const assembly = d.assembly({ id: 'assembly' })
      expect(accessors.assembly(assembly)).toBe(accessors.assembly(assembly))
    })

    it('returns a different accessor for a different assembly object with the same ID', () => {
      const first = accessors.assembly(d.assembly({ id: 'assembly' }))
      const second = accessors.assembly(d.assembly({ id: 'assembly' }))
      expect(second).not.toBe(first)
    })

    it('reuses only the latest assembly root', () => {
      const firstRoot = d.assembly({ id: 'first' })
      const secondRoot = d.assembly({ id: 'second' })
      const first = accessors.assembly(firstRoot)
      const second = accessors.assembly(secondRoot)
      expect(second).not.toBe(first)
      const firstAgain = accessors.assembly(firstRoot)
      expect(firstAgain).not.toBe(first)
      expect(firstAgain).not.toBe(second)
      expect(accessors.assembly(firstRoot)).toBe(firstAgain)
    })

    it('keeps an older accessor tied to its own assembly contents', () => {
      const oldHole = d.hole({ id: 'old' })
      const newHole = d.hole({ id: 'new' })
      const oldAssembly = d.assembly({ id: 'assembly', holes: [oldHole] })
      const oldAccessor = accessors.assembly(oldAssembly)
      const newAssembly = d.assembly({ id: 'assembly', holes: [newHole] })
      const newAccessor = accessors.assembly(newAssembly)
      expect(oldAccessor.hole.byId('old')).toBe(oldHole)
      expect(oldAccessor.optional.hole.byId('new')).toBeUndefined()
      expect(newAccessor.hole.byId('new')).toBe(newHole)
      expect(newAccessor.optional.hole.byId('old')).toBeUndefined()
    })
  })
})
