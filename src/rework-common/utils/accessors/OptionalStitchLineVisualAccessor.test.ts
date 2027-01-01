import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalStitchLineVisualAccessor } from './OptionalStitchLineVisualAccessor'

describe('OptionalStitchLineVisualAccessor', () => {
  const first = d.stitchLineVisuals({ id: 'first', name: 'Shared' })
  const second = d.stitchLineVisuals({ id: 'second', name: 'Shared' })
  const accessor = new OptionalStitchLineVisualAccessor(
    d.assembly({ id: 'assembly', stitchLineVisuals: [second, first] }),
  )

  describe('byId', () => {
    it('returns the matching stitch-line visual', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('returns undefined for a missing stitch-line visual', () => {
      expect(accessor.byId('missing')).toBeUndefined()
    })
  })

  describe('stitchLineVisuals', () => {
    it('returns all stitch-line visuals in record order', () => {
      expect(accessor.stitchLineVisuals()).toEqual([second, first])
    })
  })

  describe('names', () => {
    it('returns the unique stitch-line-visual names', () => {
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })

    it('returns a new set that cannot change later results', () => {
      const names = accessor.names()
      names.clear()
      names.add('Temporary')
      expect(accessor.names()).toEqual(new Set(['Shared']))
    })
  })

  it('works with all public methods detached', () => {
    const { byId, stitchLineVisuals, names } = accessor
    expect(() => {
      byId('first')
      stitchLineVisuals()
      names()
    }).not.toThrow()
  })
})
