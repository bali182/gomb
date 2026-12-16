import { describe, expect, it } from 'vitest'
import { pocketItemTemplates } from '../data/pocketItemTemplates'
import type { BindingSchema } from '../schemas/bindings'
import type { ModelObjectSchema } from '../schemas/modelObject'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import { d } from '../testData'
import { EN } from '../translations/en'
import { NameGenerator } from '../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../utils/factory/ReadonlyModelObjectFactory'
import { IdGenerator } from '../utils/random/IdGenerator'
import { getSelectionOpacities } from './getSelectionOpacities'

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN))
const pocketItem = modelFactory.createPocketItem({ template: pocketItemTemplates['ID-1'], orientation: 'landscape' })

const fixture = (pocketItems: PocketItemSchema[] = [], tPocketItemIds: string[] = []) =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel', 'cluster'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.panel({ id: 'panel' }),
      d.pocketCluster({ id: 'cluster', children: ['t', 'front'] }),
      d.tPocket({ id: 't', openingId: 'opening', itemIds: tPocketItemIds }),
      d.frontPocket({ id: 'front', openingId: 'opening' }),
    ],
    pocketItems,
    holes: [d.hole({ id: 'hole', componentId: 'panel' })],
    stitchLines: [
      d.componentBoundsStitchLine({ id: 'bounds', targetId: 'panel', targetType: 'component' }),
      d.componentBoundsStitchLine({ id: 'hole-bounds', targetId: 'hole', targetType: 'hole' }),
      d.componentBoundsStitchLine({
        id: 'on-top',
        targetId: 'panel',
        targetType: 'component',
        entryComponentId: 'root-front',
      }),
      d.tPocketStitchLine({ id: 'pocket-stitch', targetId: 't', targetType: 'component' }),
    ],
  })

type SelectionCase = { selected: ModelObjectSchema; related: string[] }

describe('getSelectionOpacities', () => {
  it.each([false, true])(
    'does not dim the drawing when selecting a binding, editing pocket contents: %s',
    (isEditingPocketContents) => {
      const source = fixture()
      const snapshot = structuredClone(source)
      const binding: BindingSchema = {
        id: 'binding',
        type: 'equal-binding',
        fields: [
          { id: 'first', type: 'panel-binding-field', modelId: 'panel', field: 'width' },
          { id: 'second', type: 't-pocket-binding-field', modelId: 't', field: 'tPocketTabWidth' },
        ],
      }
      const baseline = getSelectionOpacities(undefined, source, isEditingPocketContents)
      expect(getSelectionOpacities(binding, source, isEditingPocketContents)).toEqual(baseline)
      expect(getSelectionOpacities({ ...binding, fields: [] }, source, isEditingPocketContents)).toEqual(baseline)
      expect(source).toEqual(snapshot)
    },
  )

  const source = fixture()
  const cases: SelectionCase[] = [
    ...Object.values(source.components).map((selected): SelectionCase => {
      if (selected.type === 'pocket-cluster') {
        return { selected, related: ['cluster', 't', 'front'] }
      }
      if (selected.type === 'root-panel-face') {
        return { selected, related: [selected.id, source.root] }
      }
      return { selected, related: [selected.id] }
    }),
    { selected: source.holes[0], related: ['panel'] },
    { selected: source.stitchLines[0], related: ['panel', 'root-back', 'root'] },
    { selected: source.stitchLines[1], related: ['panel', 'root-back', 'root'] },
    { selected: source.stitchLines[2], related: ['root-front', 'root-back', 'root'] },
    { selected: source.stitchLines[3], related: ['t', 'root-back', 'root'] },
  ]
  it.each(cases)('retains related components for $selected.type / $selected.id', ({ selected, related }) => {
    const result = getSelectionOpacities(selected, source, false)
    const activeComponents = Object.entries(result.components)
      .filter(([, opacity]) => opacity.fill === 1)
      .map(([id]) => id)
    expect(activeComponents).toEqual(Object.keys(source.components).filter((id) => related.includes(id)))
  })

  const openingTypes: PocketOpeningSchema['type'][] = ['straight', 'recessed', 'slanted', 'optical-illusion']
  it.each(openingTypes)('retains pocket highlighting for %s openings', (type) => {
    const source = fixture()
    const opening = { ...modelFactory.createPocketOpening({ type: type }), id: 'opening', name: 'Opening' }
    const result = getSelectionOpacities(opening, source, false)
    expect(result.components.t.fill).toBe(1)
    expect(result.components.front.fill).toBe(1)
    expect(result.components.panel.fill).toBe(0)
    expect(result.pocketItems.t.fill).toBe(1)
    expect(result.pocketItems.front.fill).toBe(1)
    expect(getSelectionOpacities({ ...opening, id: 'unused' }, source, false)).toEqual(
      getSelectionOpacities(undefined, source, false),
    )
  })

  it('does not dim the drawing when selecting an unreferenced pocket item', () => {
    const source = fixture([pocketItem])

    expect(getSelectionOpacities(pocketItem, source, false)).toEqual(getSelectionOpacities(undefined, source, false))
  })

  it('retains highlighting for pockets that reference the selected pocket item', () => {
    const source = fixture([pocketItem], [pocketItem.id])
    const result = getSelectionOpacities(pocketItem, source, false)

    expect(result.components.t.fill).toBe(1)
    expect(result.components.front.fill).toBe(0)
    expect(result.pocketItems.t.fill).toBe(1)
    expect(result.pocketItems.front.fill).toBe(0)
  })

  it('keeps only the selected stitch line highlighted', () => {
    const source = fixture()
    const selected = source.stitchLines[1]
    const result = getSelectionOpacities(selected, source, false)
    expect(
      Object.entries(result.stitchLines)
        .filter(([, opacity]) => opacity.stroke === 1)
        .map(([id]) => id),
    ).toEqual([selected.id])
  })
})

it('retains the geometry-owner relationship when the stitch entry is on another component', () => {
  const source = fixture()
  const result = getSelectionOpacities(source.components.panel, source, false)
  expect(result.stitchLines['on-top'].stroke).toBe(1)
})
