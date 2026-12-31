import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { rectPath } from '../rectPath'
import { converters } from './converters'
import { adapter } from './index'

const rectangle = (x: number, y: number, width: number, height: number) => {
  return rectPath(d.rect({ x, y, width, height }), d.cornerRadius({}))
}

const combined = (...paths: ReturnType<typeof rectangle>[]) => {
  return { type: 'combined-paths' as const, paths }
}

describe('booleanEngineAdapter', () => {
  it('unites paths', () => {
    const result = adapter.union([rectangle(0, 0, 10, 10), rectangle(5, 0, 10, 10)])

    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('solid-path')
    expect(converters.toFilledPath(result[0]).contains(d.point(7, 5))).toBe(true)
  })

  it('expands a combined subtracted operand', () => {
    const result = adapter.subtract(rectangle(0, 0, 10, 10), combined(rectangle(2, 2, 2, 2), rectangle(6, 2, 2, 2)))
    const path = result[0]

    expect(result).toHaveLength(1)
    if (path.type !== 'cutout-path') {
      throw new Error('Expected a cutout path.')
    }
    expect(path.holes).toHaveLength(2)
  })

  it('expands a combined intersected operand', () => {
    const result = adapter.intersect(
      combined(rectangle(0, 0, 10, 10), rectangle(20, 0, 10, 10)),
      rectangle(5, 0, 10, 10),
    )

    expect(result).toHaveLength(1)
    expect(result[0].type).toBe('solid-path')
    expect(converters.toFilledPath(result[0]).contains(d.point(7, 5))).toBe(true)
  })
})
