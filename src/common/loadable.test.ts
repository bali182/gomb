import { describe, expect, expectTypeOf, it, vi } from 'vitest'

import { Loadable } from './loadable'
import type { LoadableSchema } from './schemas/loadable'

describe('Loadable', () => {
  it('supports optional typed errors in both failure variants', () => {
    expect(Loadable.failed()).toEqual({ type: 'failed' })
    expect(Loadable.failedWith(12)).toEqual({ type: 'failed-with-value', data: 12 })
    expectTypeOf(Loadable.failed(new Error()).error).toEqualTypeOf<Error | undefined>()
    expectTypeOf(Loadable.failedWith(12, new Error()).error).toEqualTypeOf<Error | undefined>()
  })

  it('maps retained data and preserves the original error', () => {
    const error = new Error('Computation failed')
    const result = Loadable.map(Loadable.failedWith({ previousSize: 12 }, error), ({ previousSize }) => previousSize)

    expectTypeOf(result).toEqualTypeOf<LoadableSchema<number, Error>>()
    expect(result).toEqual({ type: 'failed-with-value', data: 12, error })
    if (result.type === 'failed-with-value') {
      expect(result.error).toBe(error)
    }
  })

  it('preserves a failure without data without calling the mapper', () => {
    const failure: LoadableSchema<number, Error> = Loadable.failed(new Error('Computation failed'))
    const transform = vi.fn(String)

    expect(Loadable.map(failure, transform)).toBe(failure)
    expect(transform).not.toHaveBeenCalled()
  })

  it('maps available data but keeps pending data pending', () => {
    expect(Loadable.map(Loadable.loaded(12), String)).toEqual(Loadable.loaded('12'))
    expect(Loadable.map(Loadable.loadingWith(12), String)).toEqual(Loadable.loadingWith('12'))
  })

  it('uses the fallback only when there is no data', () => {
    expect(Loadable.get(Loadable.failed(new Error()), 'fallback')).toBe('fallback')
    expect(Loadable.get(Loadable.failedWith('last result', new Error()), 'fallback')).toBe('last result')
    expect(Loadable.get(Loadable.loaded(undefined), 'fallback')).toBeUndefined()
  })
})
