import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EN } from '../../translations/en'
import { HU } from '../../translations/hu'
import { loadProjectFromContents } from '../../utils/loadProjectFromContents'
import { migrateProject } from '../migrateProject'
import { migrateVersionedObject } from '../migrateVersionedObject'
import { PROJECT_MIGRATIONS } from './migrations'
import { v002_extractPocketItems } from './v002_extractPocketItems'

const { nextId } = vi.hoisted(() => ({ nextId: vi.fn() }))
vi.mock('nanoid', () => ({ customAlphabet: () => nextId }))

beforeEach(() => {
  let counter = 0
  nextId.mockImplementation(() => String(++counter))
})

const historicalAssembly = () => ({
  type: 'assembly',
  id: 'assembly',
  root: 'root',
  defaultPocketOpening: 'opening',
  components: {
    root: {
      type: 'root-panel',
      id: 'root',
      name: 'Root',
      frontFaceId: 'front',
      backFaceId: 'back',
      width: 100,
      height: 100,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
    },
    front: {
      type: 'root-panel-face',
      id: 'front',
      name: 'Front',
      children: ['cluster'],
      layoutOrientation: 'horizontal',
      mainAxisAnchor: 'start',
      layoutGap: 0,
      autoLayoutGap: false,
    },
    back: {
      type: 'root-panel-face',
      id: 'back',
      name: 'Back',
      children: [],
      layoutOrientation: 'horizontal',
      mainAxisAnchor: 'start',
      layoutGap: 0,
      autoLayoutGap: false,
    },
    cluster: {
      type: 'pocket-cluster',
      id: 'cluster',
      name: 'Cluster',
      children: ['pocket'],
      orientation: 'up',
      pocketStep: 10,
      width: 100,
      height: 100,
      autoWidth: false,
      autoHeight: false,
      offAxisAnchor: 'start',
      topStretch: 0,
      rightStretch: 0,
      bottomStretch: 0,
      leftStretch: 0,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
    },
    pocket: {
      type: 't-pocket',
      id: 'pocket',
      name: 'Pocket',
      children: [],
      openingId: 'opening',
      tPocketTabWidth: 10,
      tPocketTaper: 0,
      itemId: 'EUR',
      itemOrientation: 'landscape',
      itemOpeningOffset: 4,
      itemCrossAxisOffset: -3,
    },
  },
  pocketOpenings: { opening: { type: 'straight', id: 'opening', name: 'Opening' } },
  holes: [],
  stitchLines: [],
  bindings: {},
})

const historicalProject = () => ({
  $version: 1,
  id: 'project',
  name: 'Historical project',
  subProjects: [historicalAssembly()],
  stitchingSettings: {
    stitchMargin: 4,
    stitchHoleLength: 1.7,
    stitchHoleDistance: 3.38,
    stitchHoleThickness: 0.3,
    stitchLineThickness: 0.3,
  },
  colorSettings: {
    leatherColor: '#ffffff',
    stitchHoleColor: '#000000',
    stitchLineColor: '#000000',
    strokeColor: '#000000',
    selectionColor: '#0000ff',
    pocketItemColor: '#00ff00',
    threadColor: '#ffffff',
  },
})

describe('v002_extractPocketItems', () => {
  it('deduplicates within an assembly while separating orientations and array instances', () => {
    const first = {
      type: 'front-pocket',
      id: 'a',
      itemId: 'EUR',
      itemOrientation: 'landscape',
      itemOpeningOffset: 4,
      itemCrossAxisOffset: -3,
    }
    const second = { ...first, id: 'b', itemOpeningOffset: 8 }
    const portrait = { ...first, id: 'c', itemOrientation: 'portrait' }
    const input = {
      $version: 1,
      subProjects: [{ type: 'assembly', components: { first, second, portrait }, bindings: {} }],
    }
    const output = migrateVersionedObject(input, PROJECT_MIGRATIONS, { t: HU })
    expect(output).toEqual({
      $version: 2,
      subProjects: [
        {
          type: 'assembly',
          components: {
            first: {
              type: 'front-pocket',
              id: 'a',
              itemIds: ['pocket-item-1'],
              itemOpeningOffset: 4,
              itemCrossAxisOffset: -3,
            },
            second: {
              type: 'front-pocket',
              id: 'b',
              itemIds: ['pocket-item-1'],
              itemOpeningOffset: 8,
              itemCrossAxisOffset: -3,
            },
            portrait: {
              type: 'front-pocket',
              id: 'c',
              itemIds: ['pocket-item-2'],
              itemOpeningOffset: 4,
              itemCrossAxisOffset: -3,
            },
          },
          bindings: {},
          pocketItems: {
            'pocket-item-1': {
              type: 'pocket-item',
              id: 'pocket-item-1',
              name: 'EUR (fekvő)',
              width: 160,
              height: 82,
              topLeftRadius: 0,
              topRightRadius: 0,
              bottomLeftRadius: 0,
              bottomRightRadius: 0,
            },
            'pocket-item-2': {
              type: 'pocket-item',
              id: 'pocket-item-2',
              name: 'EUR (álló)',
              width: 82,
              height: 160,
              topLeftRadius: 0,
              topRightRadius: 0,
              bottomLeftRadius: 0,
              bottomRightRadius: 0,
            },
          },
        },
      ],
    })
    // These are raw historical records, independent of the current model types.
    const results = output.subProjects
    expect(Array.isArray(results)).toBe(true)
    if (!Array.isArray(results)) {
      throw new Error('Expected assembly results')
    }
    expect(results[0].components.first.itemIds).not.toBe(results[0].components.second.itemIds)
    expect(first).toHaveProperty('itemId', 'EUR')
    expect(output.$version).toBe(2)
  })

  it('uses separate objects and avoids ID collisions within each assembly', () => {
    const assembly = {
      type: 'assembly',
      id: 'assembly',
      components: {
        pocket: { type: 't-pocket', id: 'pocket-item-1', itemId: 'ID-1', itemOrientation: 'portrait' },
      },
      bindings: {},
    }
    const otherAssembly = { ...structuredClone(assembly), id: 'other' }
    otherAssembly.components.pocket.id = 'pocket-item-2'
    const output = { subProjects: [structuredClone(assembly), otherAssembly] }
    v002_extractPocketItems.migrate(output, { t: EN })
    expect(output.subProjects).toMatchObject([
      {
        pocketItems: {
          'pocket-item-2': {
            name: 'ID-1 (portrait)',
            width: 53.98,
            height: 85.6,
            topLeftRadius: 3.18,
            topRightRadius: 3.18,
            bottomLeftRadius: 3.18,
            bottomRightRadius: 3.18,
          },
        },
      },
      { pocketItems: { 'pocket-item-3': { name: 'ID-1 (portrait)' } } },
    ])
  })

  it('omits absent, unknown and inherited catalogue keys and retains unrelated data', () => {
    const input = {
      subProjects: [
        {
          type: 'assembly',
          extra: 42,
          components: {
            empty: { type: 'front-pocket', itemOrientation: 'portrait' },
            unknown: { type: 't-pocket', itemId: 'removed', itemOrientation: 'landscape' },
            inherited: { type: 't-pocket', itemId: '__proto__', itemOrientation: 'landscape' },
            panel: { type: 'panel', name: 'Untouched' },
          },
          bindings: {},
        },
        { type: 'pattern', untouched: true },
      ],
    }
    v002_extractPocketItems.migrate(input, { t: EN })
    expect(input).toEqual({
      $version: 2,
      subProjects: [
        {
          type: 'assembly',
          extra: 42,
          components: {
            empty: { type: 'front-pocket', itemIds: [] },
            unknown: { type: 't-pocket', itemIds: [] },
            inherited: { type: 't-pocket', itemIds: [] },
            panel: { type: 'panel', name: 'Untouched' },
          },
          bindings: {},
          pocketItems: {},
        },
        { type: 'pattern', untouched: true },
      ],
    })
  })

  it('deletes whole bindings containing a removed field and preserves offset bindings', () => {
    const offset = {
      id: 'offset',
      type: 'equal-binding',
      fields: [{ id: 'offset-field', type: 't-pocket-binding-field', modelId: 'pocket', field: 'itemOpeningOffset' }],
    }
    const input = {
      subProjects: [
        {
          type: 'assembly',
          components: {},
          bindings: {
            offset,
            id: { fields: [offset.fields[0], { type: 'front-pocket-binding-field', field: 'itemId' }] },
            orientation: { fields: [{ type: 't-pocket-binding-field', field: 'itemOrientation' }] },
            empty: { fields: [] },
          },
        },
      ],
    }
    v002_extractPocketItems.migrate(input, { t: EN })
    expect(input.subProjects[0].bindings).toEqual({ offset, empty: { fields: [] } })
  })

  it.each([
    { type: 't-pocket', itemId: 123, itemOrientation: 'portrait' },
    { type: 't-pocket', itemId: 'ID-1' },
    { type: 'front-pocket', itemId: 'EUR', itemOrientation: 'diagonal' },
  ])('rejects malformed historical selection without modifying the input', (pocket) => {
    const input = { $version: 1, subProjects: [{ type: 'assembly', components: { pocket }, bindings: {} }] }
    const snapshot = structuredClone(input)
    expect(() => migrateVersionedObject(input, PROJECT_MIGRATIONS, { t: EN })).toThrow('Cannot migrate pocket')
    expect(input).toEqual(snapshot)
  })

  it('preserves the input when a malformed binding fails after an item was extracted', () => {
    const input = { $version: 1, subProjects: [{ ...historicalAssembly(), bindings: { broken: { fields: [null] } } }] }
    const snapshot = structuredClone(input)
    expect(() => migrateVersionedObject(input, PROJECT_MIGRATIONS, { t: EN })).toThrow('Cannot migrate binding')
    expect(input).toEqual(snapshot)
  })

  it('runs the complete registry, validates the result and preserves it through reload', () => {
    const input = historicalProject()
    const snapshot = structuredClone(input)
    const result = migrateProject(input, { t: EN })
    expect(result.$version).toBe(2)
    expect(result.subProjects[0].pocketItems['pocket-item-1'].name).toBe('EUR (landscape)')
    expect(loadProjectFromContents(JSON.stringify(result), { t: EN })).toEqual(result)
    expect(input).toEqual(snapshot)
  })
})
