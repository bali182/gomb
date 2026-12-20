import { describe, expect, it } from 'vitest'
import type {
  IdPrefixSchema,
  NameGeneratorSchema,
  NamePrefixWithoutParamsSchema,
  NameRequestSchema,
  PocketItemNameParamsSchema,
} from '../../schemas/idGenerator'
import { EN } from '../../translations/en'
import { HU } from '../../translations/hu'
import { NameGenerator } from './NameGenerator'

// These calls are checked by TypeScript; this function is deliberately never invoked.
const _checkNameParams = (generator: NameGeneratorSchema, prefix: IdPrefixSchema): void => {
  const params: PocketItemNameParamsSchema = { templateId: 'EUR', orientation: 'portrait' }
  const forbidden = new Set<string>()
  generator.get({ prefix: 'panel' })
  generator.get({ prefix: 'panel' }, forbidden)
  // @ts-expect-error Pocket item names require their parameters.
  generator.get({ prefix: 'pocket-item' }, forbidden)
  // @ts-expect-error Pocket item names require their parameters even without a forbidden set.
  generator.get({ prefix: 'pocket-item' })
  generator.get({ prefix: 'pocket-item', params }, forbidden)
  generator.get({ prefix: 'pocket-item', params }, undefined)
  generator.getAndForbid({ prefix: 'panel' }, forbidden)
  generator.getAndForbid({ prefix: 'pocket-item', params }, forbidden)

  // @ts-expect-error The old string-based API is not supported.
  generator.get('panel', forbidden)
  // @ts-expect-error The old string-based API is not supported.
  generator.getAndForbid('panel', forbidden)
  // @ts-expect-error Reserving a name requires a forbidden set.
  generator.getAndForbid({ prefix: 'panel' })
  const readonlyForbidden: ReadonlySet<string> = forbidden
  // @ts-expect-error Reserving a name requires a mutable set.
  generator.getAndForbid({ prefix: 'panel' }, readonlyForbidden)

  // @ts-expect-error Reserving a pocket item name also requires its parameters.
  generator.getAndForbid({ prefix: 'pocket-item' }, forbidden)
  // @ts-expect-error Explicit undefined does not satisfy the required parameters.
  generator.get({ prefix: 'pocket-item', params: undefined }, forbidden)

  // @ts-expect-error Panel names do not accept extra parameters.
  generator.get({ prefix: 'panel', params }, forbidden)
  // @ts-expect-error The prefix must support the supplied parameters.
  generator.get({ prefix, params }, forbidden)
  // @ts-expect-error Panel names do not accept extra parameters.
  generator.getAndForbid({ prefix: 'panel', params }, forbidden)

  const missingOrientation = { templateId: params.templateId }
  // @ts-expect-error Pocket item names require an orientation.
  generator.get({ prefix: 'pocket-item', params: missingOrientation }, forbidden)
  const unknownTemplate = { ...params, templateId: 'missing' }
  // @ts-expect-error The template ID must be known.
  generator.get({ prefix: 'pocket-item', params: unknownTemplate }, forbidden)
  const unknownOrientation = { ...params, orientation: 'up' }
  // @ts-expect-error The orientation must be known.
  generator.get({ prefix: 'pocket-item', params: unknownOrientation }, forbidden)
}

// Concrete instances must enforce the same signatures as the public interface.
const _checkConcreteNameParams = (generator: NameGenerator): void => {
  // @ts-expect-error The concrete class does not expose a legacy overload.
  generator.get('panel')
  // @ts-expect-error Pocket item names require their parameters.
  generator.get({ prefix: 'pocket-item' })
  // @ts-expect-error Pocket item names require their parameters.
  generator.get({ prefix: 'pocket-item' }, new Set<string>())
  // @ts-expect-error Reserving a pocket item name requires its parameters.
  generator.getAndForbid({ prefix: 'pocket-item' }, new Set<string>())
}

describe('NameGenerator', () => {
  describe('get', () => {
    it.each<[NamePrefixWithoutParamsSchema, string]>([
      ['panel', 'Panel 1'],
      ['front-pocket', 'Front pocket 1'],
      ['t-pocket', 'T-pocket 1'],
      ['hole', 'Hole 1'],
      ['component-bounds-stitch-line', 'Stitching 1'],
      ['t-pocket-stitch-line', 'Pocket stitching 1'],
    ])('starts %s names at one in an empty pool', (type, expected) => {
      expect(new NameGenerator(EN).get({ prefix: type })).toBe(expected)
    })

    it('uses the largest index across known base names without filling gaps', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['Panel 2', 'T-pocket 10', 'Front pocket 4'])

      expect(generator.get({ prefix: 'front-pocket' }, forbidden)).toBe('Front pocket 11')
      expect(generator.get({ prefix: 'panel' }, forbidden)).toBe('Panel 11')
    })

    it('shares indices between stitch line types in the same pool', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['Stitching 2', 'Pocket stitching 7'])

      expect(generator.get({ prefix: 'component-bounds-stitch-line' }, forbidden)).toBe('Stitching 8')
      expect(generator.get({ prefix: 't-pocket-stitch-line' }, forbidden)).toBe('Pocket stitching 8')
    })

    it('ignores manually assigned names and names without a matching numeric suffix', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['T-pocket 4', 'My panel 99', 'Panel', 'Panel invalid', 'Panel-99', 'Panel -5'])

      expect(generator.get({ prefix: 'panel' }, forbidden)).toBe('Panel 5')
    })

    it('recognizes only the configured language default names', () => {
      const forbidden = new Set(['T-pocket 10', 'T-zseb 4'])

      expect(new NameGenerator(EN).get({ prefix: 'front-pocket' }, forbidden)).toBe('Front pocket 11')
      expect(new NameGenerator(HU).get({ prefix: 'front-pocket' }, forbidden)).toBe('Elülső zseb 5')
    })

    it('does not reserve returned names or mutate a readonly pool', () => {
      const generator = new NameGenerator(EN)
      const forbidden: ReadonlySet<string> = new Set(['Panel 5'])

      expect(generator.get({ prefix: 't-pocket' }, forbidden)).toBe('T-pocket 6')
      expect(generator.get({ prefix: 't-pocket' }, forbidden)).toBe('T-pocket 6')
      expect([...forbidden]).toEqual(['Panel 5'])
    })

    it('keeps separate pools independent', () => {
      const generator = new NameGenerator(EN)

      expect(generator.get({ prefix: 'panel' }, new Set(['T-pocket 20']))).toBe('Panel 21')
      expect(generator.get({ prefix: 'hole' }, new Set(['Hole 2']))).toBe('Hole 3')
      expect(generator.get({ prefix: 'panel' })).toBe('Panel 1')
    })

    it('reuses the next index after the largest existing name is deleted', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['Panel 5', 'T-pocket 7'])

      expect(generator.get({ prefix: 'front-pocket' }, forbidden)).toBe('Front pocket 8')
      forbidden.delete('T-pocket 7')
      expect(generator.get({ prefix: 'front-pocket' }, forbidden)).toBe('Front pocket 6')
    })
  })

  describe('getAndForbid', () => {
    it('reserves consecutive indices across different default base names', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['Panel 5'])

      expect(generator.getAndForbid({ prefix: 'front-pocket' }, forbidden)).toBe('Front pocket 6')
      expect(generator.getAndForbid({ prefix: 't-pocket' }, forbidden)).toBe('T-pocket 7')
      expect(generator.getAndForbid({ prefix: 'panel' }, forbidden)).toBe('Panel 8')
      expect(forbidden).toEqual(new Set(['Panel 5', 'Front pocket 6', 'T-pocket 7', 'Panel 8']))
    })
  })

  describe('getByBaseName', () => {
    it('keeps the nearest free source-based name regardless of other default name indices', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['Panel 2', 'Panel 4', 'T-pocket 10'])

      expect(generator.getByBaseName('Panel 2', forbidden)).toBe('Panel 3')
      expect(forbidden.has('Panel 3')).toBe(false)
    })

    it('trims a custom base name and skips only its occupied names', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['My pocket 1', 'My pocket 3', 'Panel 20'])

      expect(generator.getByBaseName('  My pocket  ', forbidden)).toBe('My pocket 2')
    })

    it('continues a custom numbered name from its own suffix', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['My pocket 8', 'My pocket 10', 'Panel 20'])

      expect(generator.getByBaseName('  My pocket 7  ', forbidden)).toBe('My pocket 9')
    })
  })

  describe('getByBaseNameAndForbid', () => {
    it('reserves source-based names without adopting the default name pool maximum', () => {
      const generator = new NameGenerator(EN)
      const forbidden = new Set(['Panel 2', 'T-pocket 10'])

      expect(generator.getByBaseNameAndForbid('Panel 2', forbidden)).toBe('Panel 3')
      expect(generator.getByBaseNameAndForbid('Panel 2', forbidden)).toBe('Panel 4')
      expect(forbidden).toEqual(new Set(['Panel 2', 'T-pocket 10', 'Panel 3', 'Panel 4']))
    })
  })

  describe.each([
    { language: 'English', t: EN, landscape: 'landscape', portrait: 'portrait', custom: 'Custom' },
    { language: 'Hungarian', t: HU, landscape: 'fekvő', portrait: 'álló', custom: 'Egyedi' },
  ])('$language pocket item names', ({ t, landscape, portrait, custom }) => {
    const generator = new NameGenerator(t)

    it.each([
      ['ID-1', 'landscape', `ID-1 (${landscape}) 1`],
      ['ID-1', 'portrait', `ID-1 (${portrait}) 1`],
      ['EUR', 'landscape', `EUR (${landscape}) 1`],
      ['EUR', 'portrait', `EUR (${portrait}) 1`],
      ['custom', 'landscape', `${custom} 1`],
      ['custom', 'portrait', `${custom} 1`],
    ] as const)('generates %s %s names', (templateId, orientation, expected) => {
      expect(generator.get({ prefix: 'pocket-item', params: { templateId, orientation } }, undefined)).toBe(expected)
    })

    it('shares creation indices across templates, orientations and custom items', () => {
      const forbidden = new Set([`EUR (${landscape}) 1`, `ID-1 (${portrait}) 3`])
      expect(
        generator.get({ prefix: 'pocket-item', params: { templateId: 'EUR', orientation: 'portrait' } }, forbidden),
      ).toBe(`EUR (${portrait}) 4`)

      forbidden.add(`${custom} 7`)
      expect(
        generator.get({ prefix: 'pocket-item', params: { templateId: 'EUR', orientation: 'portrait' } }, forbidden),
      ).toBe(`EUR (${portrait}) 8`)
      expect(
        generator.get({ prefix: 'pocket-item', params: { templateId: 'custom', orientation: 'portrait' } }, forbidden),
      ).toBe(`${custom} 8`)
    })

    it('includes manually renamed items in the pocket item creation sequence', () => {
      const forbidden = new Set([`EUR (${portrait}) 3`, 'Saját kártya 99'])
      const request: NameRequestSchema = {
        prefix: 'pocket-item',
        params: { templateId: 'EUR', orientation: 'portrait' },
      }
      expect(generator.get(request, forbidden)).toBe(`EUR (${portrait}) 100`)
      expect(generator.getAndForbid(request, forbidden)).toBe(`EUR (${portrait}) 100`)
      expect(
        generator.getAndForbid(
          {
            prefix: 'pocket-item',
            params: { templateId: 'custom', orientation: 'portrait' },
          },
          forbidden,
        ),
      ).toBe(`${custom} 101`)
    })
  })

  describe('parameterized name numbering', () => {
    const generator = new NameGenerator(EN)
    const params: PocketItemNameParamsSchema = { templateId: 'EUR', orientation: 'portrait' }

    it('uses the largest numeric suffix in the provided pool without mutating it', () => {
      const forbidden: ReadonlySet<string> = new Set([
        'EUR (portrait) 1',
        'EUR (portrait) 3',
        'EUR (landscape) 20',
        'ID-1 (portrait) 40',
        'Panel 100',
        'My card 999',
      ])
      const snapshot = [...forbidden]
      expect(generator.get({ prefix: 'pocket-item', params }, forbidden)).toBe('EUR (portrait) 1000')
      expect(generator.get({ prefix: 'pocket-item', params }, forbidden)).toBe('EUR (portrait) 1000')
      expect([...forbidden]).toEqual(snapshot)
    })

    it('reserves the generated name and advances past existing names', () => {
      const forbidden = new Set(['EUR (portrait) 1', 'EUR (portrait) 3'])
      expect(generator.getAndForbid({ prefix: 'pocket-item', params }, forbidden)).toBe('EUR (portrait) 4')
      expect(generator.getAndForbid({ prefix: 'pocket-item', params }, forbidden)).toBe('EUR (portrait) 5')
      expect(forbidden).toEqual(
        new Set(['EUR (portrait) 1', 'EUR (portrait) 3', 'EUR (portrait) 4', 'EUR (portrait) 5']),
      )
    })

    it('keeps the translated-name check for default names', () => {
      const forbidden = new Set(['Panel 5', 'EUR (portrait) 100'])
      expect(generator.get({ prefix: 'panel' }, forbidden)).toBe('Panel 6')
    })
  })
})
