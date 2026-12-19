import { describe, expect, it } from 'vitest'
import { PocketEditorTabs } from '../constants/editorTabs'
import { pocketItemTemplates } from '../data/pocketItemTemplates'
import type { BindingSchema } from '../schemas/bindings'
import type { PocketItemSchema } from '../schemas/pocketItem'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { AssemblyItemSchema } from '../schemas/subProject'
import { d } from '../testData'
import { EN } from '../translations/en'
import { accessors } from '../utils/accessors'
import { NameGenerator } from '../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../utils/factory/ReadonlyModelObjectFactory'
import { IdGenerator } from '../utils/random/IdGenerator'
import { selection } from '../utils/selection/selection'
import { getSelectionOpacities } from './getSelectionOpacities'

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN))
const pocketItem = modelFactory.createPocketItem({ template: pocketItemTemplates['ID-1'], orientation: 'landscape' })

const view = {
  editorTabs: undefined,
  isInteractive: true,
  isShowingPocketItems: true,
}

const fixture = (
  pocketItems: PocketItemSchema[] = [],
  tPocketItemIds: string[] = [],
  frontPocketItemIds: string[] = [],
) =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel', 'cluster'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [
      d.panel({ id: 'panel' }),
      d.pocketCluster({ id: 'cluster', children: ['t', 'front'] }),
      d.tPocket({ id: 't', openingId: 'opening', itemIds: tPocketItemIds }),
      d.frontPocket({ id: 'front', openingId: 'opening', itemIds: frontPocketItemIds }),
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

type SelectionCase = { selected: AssemblyItemSchema; related: string[] }

describe('getSelectionOpacities', () => {
  it.each([false, true])('does not dim the drawing when selecting a binding, has fields: %s', (hasFields) => {
    const binding: BindingSchema = {
      id: 'binding',
      type: 'equal-binding',
      fields: hasFields
        ? [
            { id: 'first', type: 'panel-binding-field', modelId: 'panel', field: 'width' },
            { id: 'second', type: 't-pocket-binding-field', modelId: 't', field: 'tPocketTabWidth' },
          ]
        : [],
    }
    const source = { ...fixture([pocketItem], [pocketItem.id]), bindings: { binding } }
    const snapshot = structuredClone(source)
    const accessor = accessors.assembly(source)
    const baseline = getSelectionOpacities({ ...view, selected: undefined, accessor })
    expect(getSelectionOpacities({ ...view, selected: selection.create.binding(binding), accessor })).toEqual(baseline)
    expect(source).toEqual(snapshot)
  })

  const source = fixture()
  const accessor = accessors.assembly(source)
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
    const result = getSelectionOpacities({
      ...view,
      selected: selection.create.assemblyItem(selected),
      accessor,
    })
    const activeComponents = Object.entries(result.components)
      .filter(([, opacity]) => opacity.fill === 1)
      .map(([id]) => id)
    expect(activeComponents).toEqual(Object.keys(source.components).filter((id) => related.includes(id)))
  })

  const openingTypes: PocketOpeningSchema['type'][] = ['straight', 'recessed', 'slanted', 'optical-illusion']
  it.each(openingTypes)('retains pocket highlighting for %s openings', (type) => {
    const opening = { ...modelFactory.createPocketOpening({ type: type }), id: 'opening', name: 'Opening' }
    const unused = { ...opening, id: 'unused' }
    const source = {
      ...fixture([pocketItem], [pocketItem.id], [pocketItem.id]),
      pocketOpenings: { opening, unused },
    }
    const accessor = accessors.assembly(source)
    const result = getSelectionOpacities({
      ...view,
      selected: selection.create.pocketOpening(opening),
      accessor,
    })
    expect(result.components.t.fill).toBe(1)
    expect(result.components.front.fill).toBe(1)
    expect(result.components.panel.fill).toBe(0)
    expect(result.pocketItems.t[pocketItem.id].fill).toBe(1)
    expect(result.pocketItems.front[pocketItem.id].fill).toBe(1)
    expect(getSelectionOpacities({ ...view, selected: selection.create.pocketOpening(unused), accessor })).toEqual(
      getSelectionOpacities({ ...view, selected: undefined, accessor }),
    )
  })

  it('does not dim the drawing when selecting an unreferenced pocket item', () => {
    const otherItem = { ...pocketItem, id: 'other-item' }
    const source = fixture([pocketItem, otherItem], [otherItem.id])
    const accessor = accessors.assembly(source)

    expect(getSelectionOpacities({ ...view, selected: selection.create.pocketItem(pocketItem.id), accessor })).toEqual(
      getSelectionOpacities({ ...view, selected: undefined, accessor }),
    )
  })

  it('highlights all occurrences for an item selection and only one for a reference selection', () => {
    const otherItem = { ...pocketItem, id: 'other-item' }
    const itemIds = [pocketItem.id, otherItem.id]
    const source = fixture([pocketItem, otherItem], itemIds, itemIds)
    const accessor = accessors.assembly(source)
    const itemSelection = getSelectionOpacities({
      ...view,
      selected: selection.create.pocketItem(pocketItem.id),
      accessor,
    })

    expect(itemSelection.components.t).toEqual({ fill: 0, stroke: 0.3 })
    expect(itemSelection.components.front).toEqual({ fill: 0, stroke: 0.3 })
    expect(itemSelection.stitchLines['pocket-stitch'].stroke).toBe(0.3)
    expect(itemSelection.pocketItems.t[pocketItem.id]).toEqual({ fill: 1, stroke: 1 })
    expect(itemSelection.pocketItems.front[pocketItem.id]).toEqual({ fill: 1, stroke: 1 })
    expect(itemSelection.pocketItems.t[otherItem.id]).toEqual({ fill: 0, stroke: 0.3 })

    const referenceParams = {
      ...view,
      selected: selection.create.pocketItemReference('t', pocketItem.id),
      accessor,
    }
    const referenceSelection = getSelectionOpacities(referenceParams)

    expect(referenceSelection.components.t.fill).toBe(1)
    expect(referenceSelection.pocketItems.t[pocketItem.id]).toEqual({ fill: 1, stroke: 1 })
    expect(referenceSelection.pocketItems.t[otherItem.id]).toEqual({ fill: 0, stroke: 0.3 })
    expect(referenceSelection.pocketItems.front[pocketItem.id]).toEqual({ fill: 0, stroke: 0.3 })
    const contentsParams = {
      ...referenceParams,
      editorTabs: { t: PocketEditorTabs.contents, front: PocketEditorTabs.layout },
    }
    expect(getSelectionOpacities(contentsParams)).toEqual({
      ...referenceSelection,
      components: {
        ...referenceSelection.components,
        t: { ...referenceSelection.components.t, fill: 0.4 },
      },
    })
    expect(getSelectionOpacities({ ...referenceParams, editorTabs: { front: PocketEditorTabs.contents } })).toEqual(
      referenceSelection,
    )
    expect(getSelectionOpacities({ ...contentsParams, isInteractive: false })).toEqual(referenceSelection)
    expect(getSelectionOpacities({ ...contentsParams, isShowingPocketItems: false })).toEqual(referenceSelection)
  })

  it('keeps only the selected stitch line highlighted', () => {
    const source = fixture()
    const selected = source.stitchLines[1]
    const result = getSelectionOpacities({
      ...view,
      selected: selection.create.stitchLine(selected),
      accessor: accessors.assembly(source),
    })
    expect(
      Object.entries(result.stitchLines)
        .filter(([, opacity]) => opacity.stroke === 1)
        .map(([id]) => id),
    ).toEqual([selected.id])
  })
})

it('retains the geometry-owner relationship when the stitch entry is on another component', () => {
  const source = fixture()
  const result = getSelectionOpacities({
    ...view,
    selected: selection.create.component(source.components.panel),
    accessor: accessors.assembly(source),
  })
  expect(result.stitchLines['on-top'].stroke).toBe(1)
})
