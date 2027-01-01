import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { OptionalStitchLineVisualAccessor } from './OptionalStitchLineVisualAccessor'
import { StitchLineVisualAccessor } from './StitchLineVisualAccessor'

describe('StitchLineVisualAccessor', () => {
  const first = d.stitchLineVisuals({ id: 'first', name: 'Shared' })
  const second = d.stitchLineVisuals({ id: 'second', name: 'Shared' })
  const optional = new OptionalStitchLineVisualAccessor(
    d.assembly({ id: 'assembly', stitchLineVisuals: [second, first] }),
  )
  const accessor = new StitchLineVisualAccessor(optional, { type: 'assembly', id: 'assembly' })

  describe('byId', () => {
    it('returns the matching stitch-line visual', () => {
      expect(accessor.byId('first')).toBe(first)
    })

    it('throws for a missing stitch-line visual', () => {
      expect(() => accessor.byId('missing')).toThrow()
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
