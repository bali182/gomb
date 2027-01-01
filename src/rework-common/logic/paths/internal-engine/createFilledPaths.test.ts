import { describe, expect, it } from 'vitest'

import { d } from '../../../testData'
import { createFilledPaths } from './createFilledPaths'
import { FilledPath } from './geometry/FilledPath'
import { etd } from './testHelpers'

describe('createFilledPaths', () => {
  it('groups a clockwise boundary as a hole of its containing outline', () => {
    const paths = createFilledPaths([etd.ccwRectLines(0, 0, 10, 10), etd.cwRectLines(2, 2, 6, 6)])

    expect(paths).toHaveLength(1)
    expect(paths[0].holes).toHaveLength(1)
    expect(paths[0].contains(d.point(1, 1))).toBe(true)
    expect(paths[0].contains(d.point(5, 5))).toBe(false)
  })

  it('keeps a material island inside a hole', () => {
    const paths = createFilledPaths([
      etd.ccwRectLines(0, 0, 10, 10),
      etd.cwRectLines(2, 2, 6, 6),
      etd.ccwRectLines(4, 4, 2, 2),
    ])

    expect(paths).toHaveLength(2)
    expect(paths.filter((path) => path.holes.length === 1)).toHaveLength(1)
    expect(paths.some((path) => path.contains(d.point(5, 5)))).toBe(true)
  })

  it('drops zero-area boundaries', () => {
    const paths = createFilledPaths([[etd.line(0, 0, 10, 0), etd.line(10, 0, 0, 0)]])

    expect(paths).toEqual([])
  })

  it('returns empty paths for empty input', () => {
    expect(createFilledPaths([])).toEqual([])
    expect(new FilledPath([], []).contains(d.point(0, 0))).toBe(false)
  })
})
