import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { rectPath } from '../rectPath'
import { converters } from './converters'
import { adapter } from './index'

describe('booleanEngineAdapter', () => {
  it('unites paths', () => {
    const result = adapter.union([
      rectPath(d.rect({ x: 0, y: 0, width: 10, height: 10 })),
      rectPath(d.rect({ x: 5, y: 0, width: 10, height: 10 })),
    ])

    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('solid-path')
    expect(converters.toFilledPath(result[0]).contains(d.point(7, 5))).toBe(true)
  })

  it('expands a combined subtracted operand', () => {
    const result = adapter.subtract(
      rectPath(d.rect({ x: 0, y: 0, width: 10, height: 10 })),
      d.combinedPaths({
        paths: [
          rectPath(d.rect({ x: 2, y: 2, width: 2, height: 2 })),
          rectPath(d.rect({ x: 6, y: 2, width: 2, height: 2 })),
        ],
      }),
    )
    const path = result[0]

    expect(result).toHaveLength(1)
    if (path.type !== 'cutout-path') {
      throw new Error('Expected a cutout path.')
    }
    expect(path.holes).toHaveLength(2)
  })

  it('expands a combined intersected operand', () => {
    const result = adapter.intersect(
      d.combinedPaths({
        paths: [
          rectPath(d.rect({ x: 0, y: 0, width: 10, height: 10 })),
          rectPath(d.rect({ x: 20, y: 0, width: 10, height: 10 })),
        ],
      }),
      rectPath(d.rect({ x: 5, y: 0, width: 10, height: 10 })),
    )

    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('solid-path')
    expect(converters.toFilledPath(result[0]).contains(d.point(7, 5))).toBe(true)
  })
})
