import { describe, expect, expectTypeOf, it } from 'vitest'
import { customPocketItemTemplate } from '../../data/pocketItemTemplates'
import type { AssemblyItemSelectionIdSchema, PocketItemReferenceSelectionIdSchema } from '../../schemas/selectionId'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { accessors } from '../accessors'
import { NameGenerator } from '../factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../factory/ReadonlyModelObjectFactory'
import { IdGenerator } from '../random/IdGenerator'
import { selection } from './selection'

const factory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN))
const item = {
  ...factory.createPocketItem({ template: customPocketItemTemplate, orientation: 'landscape' }),
  id: 'item:%',
}
const binding = { ...factory.createEqualBinding({}), id: 'binding:%' }
const straight = { ...factory.createStraightPocketOpening({}), id: 'straight:%' }
const recessed = { ...factory.createRecessedPocketOpening({}), id: 'recessed:%' }
const slanted = { ...factory.createSlantedPocketOpening({}), id: 'slanted:%' }
const opticalIllusion = { ...factory.createOpticalIllusionPocketOpening({}), id: 'optical-illusion:%' }
const panel = d.panel({ id: 'panel:%' })
const guide = d.guide({ id: 'guide:%' })
const frontPocket = d.frontPocket({
  id: 'front-pocket:%',
  openingId: straight.id,
  itemIds: [item.id, 'missing-item'],
})
const tPocket = d.tPocket({ id: 't-pocket:%', openingId: straight.id, itemIds: [item.id] })
const emptyPocket = d.tPocket({ id: 'empty-pocket', openingId: straight.id })
const cluster = d.pocketCluster({ id: 'cluster:%', children: [frontPocket.id, tPocket.id, emptyPocket.id] })
const frontFace = d.rootPanelFace({ id: 'face:%', children: [panel.id, cluster.id, guide.id] })
const root = d.rootPanel({ id: 'root:%', frontFaceId: frontFace.id })
const hole = d.hole({ id: 'hole:%', componentId: panel.id })
const boundsStitchLine = d.componentBoundsStitchLine({ id: 'bounds:%', targetType: 'component', targetId: panel.id })
const tPocketStitchLine = d.tPocketStitchLine({ id: 'stitch:%', targetType: 'component', targetId: cluster.id })

const components = [panel, guide, cluster, frontPocket, tPocket, emptyPocket]
const stitchLines = [boundsStitchLine, tPocketStitchLine]
const pocketOpenings = [straight, recessed, slanted, opticalIllusion]
const assembly = d.assembly({
  id: 'assembly',
  root,
  frontFace,
  components,
  stitchLines,
  holes: [hole],
  pocketOpenings,
  pocketItems: [item],
  bindings: { [binding.id]: binding },
})
const accessor = accessors.assembly(assembly)

describe('selection', () => {
  it.each([
    [root, selection.create.rootPanel(root.id), selection.is.rootPanel, selection.matches.rootPanel],
    [
      frontFace,
      selection.create.rootPanelFace(frontFace.id),
      selection.is.rootPanelFace,
      selection.matches.rootPanelFace,
    ],
    [panel, selection.create.panel(panel.id), selection.is.panel, selection.matches.panel],
    [cluster, selection.create.pocketCluster(cluster.id), selection.is.pocketCluster, selection.matches.pocketCluster],
    [
      frontPocket,
      selection.create.frontPocket(frontPocket.id),
      selection.is.frontPocket,
      selection.matches.frontPocket,
    ],
    [tPocket, selection.create.tPocket(tPocket.id), selection.is.tPocket, selection.matches.tPocket],
    [guide, selection.create.guide(guide.id), selection.is.guide, selection.matches.guide],
    [
      boundsStitchLine,
      selection.create.componentBoundsStitchLine(boundsStitchLine.id),
      selection.is.componentBoundsStitchLine,
      selection.matches.componentBoundsStitchLine,
    ],
    [
      tPocketStitchLine,
      selection.create.tPocketStitchLine(tPocketStitchLine.id),
      selection.is.tPocketStitchLine,
      selection.matches.tPocketStitchLine,
    ],
    [hole, selection.create.hole(hole.id), selection.is.hole, selection.matches.hole],
    [binding, selection.create.equalBinding(binding.id), selection.is.binding, selection.matches.equalBinding],
    [
      straight,
      selection.create.straightPocketOpening(straight.id),
      selection.is.straightPocketOpening,
      selection.matches.straightPocketOpening,
    ],
    [
      recessed,
      selection.create.recessedPocketOpening(recessed.id),
      selection.is.recessedPocketOpening,
      selection.matches.recessedPocketOpening,
    ],
    [
      slanted,
      selection.create.slantedPocketOpening(slanted.id),
      selection.is.slantedPocketOpening,
      selection.matches.slantedPocketOpening,
    ],
    [
      opticalIllusion,
      selection.create.opticalIllusionPocketOpening(opticalIllusion.id),
      selection.is.opticalIllusionPocketOpening,
      selection.matches.opticalIllusionPocketOpening,
    ],
    [item, selection.create.pocketItem(item.id), selection.is.pocketItem, selection.matches.pocketItem],
  ] as const)('creates, identifies, matches and resolves model %s', (model, id, isModelType, matchesModelType) => {
    expect(id).toBe(`${model.type}:${model.id.replace(':%', '%3A%25')}`)
    expect(selection.create.assemblyItem(model)).toBe(id)
    expect(isModelType(id)).toBe(true)
    expect(isModelType('unrelated:other')).toBe(false)
    expect(matchesModelType(id, model.id)).toBe(true)
    expect(matchesModelType(id, 'different')).toBe(false)
    expect(selection.matches.assemblyItem(id, model)).toBe(true)
    expect(selection.matches.assemblyItem(id, { ...model, id: 'different' })).toBe(false)
    expect(selection.resolve.assemblyItem(accessor, id)).toBe(model)
  })

  it('creates, identifies, matches and resolves IDs by group', () => {
    const allComponents = [root, frontFace, ...components]
    const componentIds = allComponents.map(selection.create.component)
    const stitchLineIds = stitchLines.map(selection.create.stitchLine)
    const pocketOpeningIds = pocketOpenings.map(selection.create.pocketOpening)

    expect(componentIds).toEqual(allComponents.map(selection.create.assemblyItem))
    expect(stitchLineIds).toEqual(stitchLines.map(selection.create.assemblyItem))
    expect(pocketOpeningIds).toEqual(pocketOpenings.map(selection.create.assemblyItem))
    expect(selection.create.binding(binding)).toBe(selection.create.equalBinding(binding.id))
    expect(
      allComponents.every((model) => selection.matches.component(selection.create.assemblyItem(model), model)),
    ).toBe(true)
    expect(
      stitchLines.every((model) => selection.matches.stitchLine(selection.create.assemblyItem(model), model)),
    ).toBe(true)
    expect(
      pocketOpenings.every((model) => selection.matches.pocketOpening(selection.create.assemblyItem(model), model)),
    ).toBe(true)
    expect(selection.matches.binding(selection.create.equalBinding(binding.id), binding)).toBe(true)
    const holeId = selection.create.hole(hole.id)
    expect(selection.matches.component(holeId, panel)).toBe(false)
    expect(selection.matches.stitchLine(holeId, boundsStitchLine)).toBe(false)
    expect(selection.matches.pocketOpening(holeId, straight)).toBe(false)
    expect(selection.matches.binding(holeId, binding)).toBe(false)

    expect(componentIds.every(selection.is.component)).toBe(true)
    expect(stitchLineIds.every(selection.is.stitchLine)).toBe(true)
    expect(pocketOpeningIds.every(selection.is.pocketOpening)).toBe(true)
    expect(selection.is.component(selection.create.hole(hole.id))).toBe(false)
    expect(selection.is.stitchLine(selection.create.panel(panel.id))).toBe(false)
    expect(selection.is.pocketOpening(selection.create.pocketItem(item.id))).toBe(false)
    expect(componentIds.map((id) => selection.resolve.component(accessor, id))).toEqual(allComponents)
    expect(stitchLineIds.map((id) => selection.resolve.stitchLine(accessor, id))).toEqual(stitchLines)
    expect(pocketOpeningIds.map((id) => selection.resolve.pocketOpening(accessor, id))).toEqual(pocketOpenings)
  })

  it('resolves each concrete model type through its own resolver', () => {
    expect(selection.resolve.rootPanel(accessor, selection.create.rootPanel(root.id))).toBe(root)
    expect(selection.resolve.rootPanelFace(accessor, selection.create.rootPanelFace(frontFace.id))).toBe(frontFace)
    expect(selection.resolve.panel(accessor, selection.create.panel(panel.id))).toBe(panel)
    expect(selection.resolve.pocketCluster(accessor, selection.create.pocketCluster(cluster.id))).toBe(cluster)
    expect(selection.resolve.frontPocket(accessor, selection.create.frontPocket(frontPocket.id))).toBe(frontPocket)
    expect(selection.resolve.tPocket(accessor, selection.create.tPocket(tPocket.id))).toBe(tPocket)
    expect(selection.resolve.guide(accessor, selection.create.guide(guide.id))).toBe(guide)
    expect(
      selection.resolve.componentBoundsStitchLine(
        accessor,
        selection.create.componentBoundsStitchLine(boundsStitchLine.id),
      ),
    ).toBe(boundsStitchLine)
    expect(
      selection.resolve.tPocketStitchLine(accessor, selection.create.tPocketStitchLine(tPocketStitchLine.id)),
    ).toBe(tPocketStitchLine)
    expect(selection.resolve.hole(accessor, selection.create.hole(hole.id))).toBe(hole)
    expect(selection.resolve.binding(accessor, selection.create.equalBinding(binding.id))).toBe(binding)
    expect(selection.resolve.straightPocketOpening(accessor, selection.create.straightPocketOpening(straight.id))).toBe(
      straight,
    )
    expect(selection.resolve.recessedPocketOpening(accessor, selection.create.recessedPocketOpening(recessed.id))).toBe(
      recessed,
    )
    expect(selection.resolve.slantedPocketOpening(accessor, selection.create.slantedPocketOpening(slanted.id))).toBe(
      slanted,
    )
    expect(
      selection.resolve.opticalIllusionPocketOpening(
        accessor,
        selection.create.opticalIllusionPocketOpening(opticalIllusion.id),
      ),
    ).toBe(opticalIllusion)
    expect(selection.resolve.pocketItem(accessor, selection.create.pocketItem(item.id))).toBe(item)
  })

  it('rejects a prefix that disagrees with the stored model type', () => {
    expect(selection.resolve.component(accessor, selection.create.frontPocket(tPocket.id))).toBeUndefined()
    expect(
      selection.resolve.stitchLine(accessor, selection.create.tPocketStitchLine(boundsStitchLine.id)),
    ).toBeUndefined()
    expect(
      selection.resolve.pocketOpening(accessor, selection.create.slantedPocketOpening(straight.id)),
    ).toBeUndefined()
    expect(selection.resolve.frontPocket(accessor, selection.create.frontPocket(tPocket.id))).toBeUndefined()
    expect(
      selection.resolve.slantedPocketOpening(accessor, selection.create.slantedPocketOpening(straight.id)),
    ).toBeUndefined()
  })

  it('requires the selection ID category for each general resolver', () => {
    expectTypeOf(selection.resolve.assemblyItem).parameter(1).toEqualTypeOf<AssemblyItemSelectionIdSchema>()
    expectTypeOf(selection.resolve.pocketItemReference)
      .parameter(1)
      .toEqualTypeOf<PocketItemReferenceSelectionIdSchema>()
  })

  it('rejects malformed or missing IDs in the specific resolvers', () => {
    expect(selection.resolve.component(accessor, 'panel:bad%ZZ')).toBeUndefined()
    expect(selection.resolve.panel(accessor, 'panel:too:many')).toBeUndefined()
    expect(selection.resolve.hole(accessor, selection.create.hole('missing'))).toBeUndefined()
  })

  it('matches and resolves each occurrence of a shared item separately', () => {
    const frontId = selection.create.pocketItemReference(frontPocket.id, item.id)
    const backId = selection.create.pocketItemReference(tPocket.id, item.id)

    expect(frontId).toBe('pocket-item-reference:front-pocket%3A%25:item%3A%25')
    expect(backId).not.toBe(frontId)
    expect(selection.is.pocketItemReference(frontId)).toBe(true)
    expect(selection.is.pocketItemReference(selection.create.pocketItem(item.id))).toBe(false)
    expect(selection.is.pocketItemReference('pocket-item-reference:missing-item-part')).toBe(false)
    expect(selection.matches.pocketItemReference(frontId, frontPocket, item)).toBe(true)
    expect(selection.matches.pocketItemReference(frontId, tPocket, item)).toBe(false)
    expect(selection.matches.pocketItemReference(frontId, frontPocket, { ...item, id: 'different' })).toBe(false)
    expect(selection.matches.assemblyItem(frontId, item)).toBe(false)
    expect(selection.resolve.pocketItemReference(accessor, frontId)).toEqual([frontPocket, item])
    expect(selection.resolve.pocketItemReference(accessor, backId)).toEqual([tPocket, item])
  })

  it('distinguishes references when a colon can belong to either raw ID', () => {
    expect(selection.create.pocketItemReference('a:b', 'c')).not.toBe(selection.create.pocketItemReference('a', 'b:c'))
  })

  it.each([
    'panel:bad%ZZ',
    'panel:too:many',
    selection.create.panel('missing'),
    selection.create.panel(root.id),
    selection.create.slantedPocketOpening(straight.id),
  ] as const)('rejects invalid or unresolved model ID %s', (id) => {
    expect(selection.resolve.assemblyItem(accessor, id)).toBeUndefined()
  })

  it.each([
    'pocket-item-reference:bad%ZZ:item',
    'pocket-item-reference:pocket:bad%ZZ',
    'pocket-item-reference:too:many:parts',
    selection.create.pocketItemReference('missing-pocket', item.id),
    selection.create.pocketItemReference(panel.id, item.id),
    selection.create.pocketItemReference(emptyPocket.id, item.id),
    selection.create.pocketItemReference(frontPocket.id, 'missing-item'),
  ] as const)('rejects invalid or unresolved reference ID %s', (id) => {
    expect(selection.resolve.pocketItemReference(accessor, id)).toBeUndefined()
  })
})
