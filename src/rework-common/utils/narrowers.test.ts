import { describe, expect, it } from 'vitest'
import { narrowers } from './narrowers'

type NarrowerCase = {
  name: string
  guard: (input: never) => boolean
  assert: (input: never) => unknown
  members: readonly string[]
  invalid: string
}

const withType = (type: string): unknown => ({ type })

const narrowerCases: NarrowerCase[] = [
  {
    name: 'assembly',
    guard: narrowers.is.assembly,
    assert: narrowers.assert.assembly,
    members: ['assembly'],
    invalid: 'panel',
  },
  {
    name: 'computed assembly',
    guard: narrowers.is.computedAssembly,
    assert: narrowers.assert.computedAssembly,
    members: ['computed-assembly'],
    invalid: 'assembly',
  },
  {
    name: 'binding',
    guard: narrowers.is.binding,
    assert: narrowers.assert.binding,
    members: ['binding'],
    invalid: 'panel',
  },
  {
    name: 'component',
    guard: narrowers.is.component,
    assert: narrowers.assert.component,
    members: ['panel', 'front-pocket', 't-pocket'],
    invalid: 'hole',
  },
  { name: 'panel', guard: narrowers.is.panel, assert: narrowers.assert.panel, members: ['panel'], invalid: 'hole' },
  {
    name: 'pocket',
    guard: narrowers.is.pocket,
    assert: narrowers.assert.pocket,
    members: ['front-pocket', 't-pocket'],
    invalid: 'panel',
  },
  {
    name: 'front pocket',
    guard: narrowers.is.frontPocket,
    assert: narrowers.assert.frontPocket,
    members: ['front-pocket'],
    invalid: 't-pocket',
  },
  {
    name: 't-pocket',
    guard: narrowers.is.tPocket,
    assert: narrowers.assert.tPocket,
    members: ['t-pocket'],
    invalid: 'front-pocket',
  },
  {
    name: 'pocket item',
    guard: narrowers.is.pocketItem,
    assert: narrowers.assert.pocketItem,
    members: ['pocket-item'],
    invalid: 'hole',
  },
  { name: 'hole', guard: narrowers.is.hole, assert: narrowers.assert.hole, members: ['hole'], invalid: 'panel' },
  {
    name: 'pocket opening',
    guard: narrowers.is.pocketOpening,
    assert: narrowers.assert.pocketOpening,
    members: ['straight', 'slanted', 'recessed', 'optical-illusion'],
    invalid: 'hole',
  },
  {
    name: 'straight pocket opening',
    guard: narrowers.is.straightPocketOpening,
    assert: narrowers.assert.straightPocketOpening,
    members: ['straight'],
    invalid: 'slanted',
  },
  {
    name: 'slanted pocket opening',
    guard: narrowers.is.slantedPocketOpening,
    assert: narrowers.assert.slantedPocketOpening,
    members: ['slanted'],
    invalid: 'straight',
  },
  {
    name: 'recessed pocket opening',
    guard: narrowers.is.recessedPocketOpening,
    assert: narrowers.assert.recessedPocketOpening,
    members: ['recessed'],
    invalid: 'straight',
  },
  {
    name: 'optical illusion pocket opening',
    guard: narrowers.is.opticalIllusionPocketOpening,
    assert: narrowers.assert.opticalIllusionPocketOpening,
    members: ['optical-illusion'],
    invalid: 'straight',
  },
  {
    name: 'stitch line',
    guard: narrowers.is.stitchLine,
    assert: narrowers.assert.stitchLine,
    members: ['component-bounds-stitch-line', 't-pocket-stitch-line', 'pocket-cluster-stitch-line'],
    invalid: 'hole',
  },
  {
    name: 'component bounds stitch line',
    guard: narrowers.is.componentBoundsStitchLine,
    assert: narrowers.assert.componentBoundsStitchLine,
    members: ['component-bounds-stitch-line'],
    invalid: 't-pocket-stitch-line',
  },
  {
    name: 't-pocket stitch line',
    guard: narrowers.is.tPocketStitchLine,
    assert: narrowers.assert.tPocketStitchLine,
    members: ['t-pocket-stitch-line'],
    invalid: 'component-bounds-stitch-line',
  },
  {
    name: 'pocket cluster stitch line',
    guard: narrowers.is.pocketClusterStitchLine,
    assert: narrowers.assert.pocketClusterStitchLine,
    members: ['pocket-cluster-stitch-line'],
    invalid: 'component-bounds-stitch-line',
  },
  {
    name: 'stitch line visual',
    guard: narrowers.is.stitchLineVisual,
    assert: narrowers.assert.stitchLineVisual,
    members: ['stitch-line-visuals'],
    invalid: 'hole',
  },
  {
    name: 'layout',
    guard: narrowers.is.layout,
    assert: narrowers.assert.layout,
    members: ['horizontal-layout', 'vertical-layout', 'anchored-layout', 'pocket-cluster-layout'],
    invalid: 'horizontal-placement',
  },
  {
    name: 'horizontal layout',
    guard: narrowers.is.horizontalLayout,
    assert: narrowers.assert.horizontalLayout,
    members: ['horizontal-layout'],
    invalid: 'vertical-layout',
  },
  {
    name: 'vertical layout',
    guard: narrowers.is.verticalLayout,
    assert: narrowers.assert.verticalLayout,
    members: ['vertical-layout'],
    invalid: 'horizontal-layout',
  },
  {
    name: 'anchored layout',
    guard: narrowers.is.anchoredLayout,
    assert: narrowers.assert.anchoredLayout,
    members: ['anchored-layout'],
    invalid: 'pocket-cluster-layout',
  },
  {
    name: 'pocket cluster layout',
    guard: narrowers.is.pocketClusterLayout,
    assert: narrowers.assert.pocketClusterLayout,
    members: ['pocket-cluster-layout'],
    invalid: 'anchored-layout',
  },
  {
    name: 'placement',
    guard: narrowers.is.placement,
    assert: narrowers.assert.placement,
    members: ['horizontal-placement', 'vertical-placement', 'anchored-placement'],
    invalid: 'horizontal-layout',
  },
  {
    name: 'horizontal placement',
    guard: narrowers.is.horizontalPlacement,
    assert: narrowers.assert.horizontalPlacement,
    members: ['horizontal-placement'],
    invalid: 'vertical-placement',
  },
  {
    name: 'vertical placement',
    guard: narrowers.is.verticalPlacement,
    assert: narrowers.assert.verticalPlacement,
    members: ['vertical-placement'],
    invalid: 'horizontal-placement',
  },
  {
    name: 'anchored placement',
    guard: narrowers.is.anchoredPlacement,
    assert: narrowers.assert.anchoredPlacement,
    members: ['anchored-placement'],
    invalid: 'horizontal-placement',
  },
  {
    name: 'computed panel',
    guard: narrowers.is.computedPanel,
    assert: narrowers.assert.computedPanel,
    members: ['computed-panel'],
    invalid: 'computed-front-pocket',
  },
  {
    name: 'computed front pocket',
    guard: narrowers.is.computedFrontPocket,
    assert: narrowers.assert.computedFrontPocket,
    members: ['computed-front-pocket'],
    invalid: 'computed-panel',
  },
  {
    name: 'computed t-pocket',
    guard: narrowers.is.computedTPocket,
    assert: narrowers.assert.computedTPocket,
    members: ['computed-t-pocket'],
    invalid: 'computed-panel',
  },
  {
    name: 'line path segment',
    guard: narrowers.is.linePathSegment,
    assert: narrowers.assert.linePathSegment,
    members: ['line-path-segment'],
    invalid: 'arc-path-segment',
  },
  {
    name: 'arc path segment',
    guard: narrowers.is.arcPathSegment,
    assert: narrowers.assert.arcPathSegment,
    members: ['arc-path-segment'],
    invalid: 'line-path-segment',
  },
  {
    name: 'open path',
    guard: narrowers.is.openPath,
    assert: narrowers.assert.openPath,
    members: ['open-path'],
    invalid: 'solid-path',
  },
  {
    name: 'solid path',
    guard: narrowers.is.solidPath,
    assert: narrowers.assert.solidPath,
    members: ['solid-path'],
    invalid: 'open-path',
  },
  {
    name: 'cutout path',
    guard: narrowers.is.cutoutPath,
    assert: narrowers.assert.cutoutPath,
    members: ['cutout-path'],
    invalid: 'solid-path',
  },
  {
    name: 'closed path',
    guard: narrowers.is.closedPath,
    assert: narrowers.assert.closedPath,
    members: ['solid-path', 'cutout-path'],
    invalid: 'open-path',
  },
]

for (const tool of narrowerCases) {
  describe(`${tool.name} narrowers`, () => {
    it.each(tool.members)('recognizes %s', (member) => {
      expect(tool.guard(withType(member) as never)).toBe(true)
    })

    it('recognizes its matching member through assert', () => {
      for (const member of tool.members) {
        const input = withType(member)
        expect(tool.assert(input as never)).toBe(input)
      }
    })

    it(`rejects ${tool.invalid}`, () => {
      expect(tool.guard(withType(tool.invalid) as never)).toBe(false)
      const expectedMessage =
        tool.members.length > 1
          ? `Expected type to be one of '${tool.members.join("', '")}', but was '${tool.invalid}'.`
          : `Expected type='${tool.members[0]}', but was '${tool.invalid}'.`
      expect(() => tool.assert(withType(tool.invalid) as never)).toThrow(expectedMessage)
    })
  })
}

describe('binding value narrowers', () => {
  it.each(
    [
      undefined,
      '',
      'item',
      0,
      -0,
      NaN,
      Infinity,
      -Infinity,
      true,
      false,
      [],
      ['a', 'b'],
      [1],
      ['a', 1],
      [undefined],
      [['a']],
      new Array<string>(2),
    ].map((input) => ({ input })),
  )('accepts $input and preserves its identity', ({ input }) => {
    expect(narrowers.is.bindingValue(input)).toBe(true)
    expect(narrowers.assert.bindingValue(input)).toBe(input)
  })

  it.each([null, {}, { id: 'item' }, Symbol('item'), 1n, () => 'item'].map((input) => ({ input })))(
    'rejects $input',
    ({ input }) => {
      expect(narrowers.is.bindingValue(input)).toBe(false)
      expect(() => narrowers.assert.bindingValue(input)).toThrow()
    },
  )
})

describe('issue narrowers', () => {
  it.each(['error', 'warning', 'info'])('recognizes %s issues', (severity) => {
    expect(narrowers.is.issue({ severity, message: 'Issue' })).toBe(true)
  })

  it.each([
    null,
    [],
    {},
    { severity: 'error' },
    { message: 'Issue' },
    { severity: 'fatal', message: 'Issue' },
    { severity: 'error', message: 1 },
  ])('rejects %j', (input) => {
    expect(narrowers.is.issue(input)).toBe(false)
  })
})
