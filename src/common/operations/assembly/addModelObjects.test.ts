import { describe, expect, it, vi } from 'vitest'
import {
  defaultComponentBoundsStitchLine,
  defaultStitchingSettings,
  defaultTPocketStitchLine,
} from '../../defaultStates'
import type { PocketOrientationSchema } from '../../schemas/components'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { accessors } from '../../utils/accessors'
import { NameGenerator } from '../../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../../utils/factory/ReadonlyModelObjectFactory'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { narrowers } from '../../utils/narrowers'
import { IdGenerator } from '../../utils/random/IdGenerator'
import { addAssembly } from '../project/addAssembly'
import { addBinding } from './addBinding'
import { addComponent } from './addComponent'
import { addHole } from './addHole'
import { addPocketOpening } from './addPocketOpening'
import { addStitchLine } from './addStitchLine'
import { createBaseOperationParams } from './testUtils'

const createFactory = () => new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN))
const fixture = () =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel', 'cluster'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root', name: 'Panel 1' }),
    components: [d.panel({ id: 'panel', name: 'Panel 2' }), d.pocketCluster({ id: 'cluster' })],
    holes: [d.hole({ id: 'hole', componentId: 'panel', name: 'Hole 1' })],
    stitchLines: [
      d.componentBoundsStitchLine({ id: 'stitch', targetId: 'hole', targetType: 'hole', name: 'Stitching 1' }),
    ],
    pocketOpenings: [{ type: 'straight', id: 'opening', name: 'Straight 2' }],
  })

describe('model creation in add operations', () => {
  it.each([false, true])('uses the default leather color only when enabled: %s', (addBaseColor) => {
    const source = fixture()
    const base = createBaseOperationParams(source)
    base.settings.edit.addBaseColor = addBaseColor
    base.project.colorSettings.leatherColor = 'blue'
    const result = addComponent(base, { parentId: 'root-front', type: 'panel', position: 'end' }).assembly
    const added =
      result.components[
        accessors.assembly(result).component.childIds(accessors.assembly(result).component.rootPanel().frontFaceId)[
          accessors.assembly(result).component.childIds(accessors.assembly(result).component.rootPanel().frontFaceId)
            .length - 1
        ]
      ]
    expect(narrowers.assert.panel(added).color).toBe(addBaseColor ? 'blue' : undefined)
  })

  it('gives an explicit color precedence over the default leather color', () => {
    const source = fixture()
    const base = createBaseOperationParams(source)
    base.settings.edit.addBaseColor = true
    base.project.colorSettings.leatherColor = 'blue'
    const result = addComponent(base, { parentId: 'root-front', type: 'panel', position: 'end', color: 'red' }).assembly
    expect(
      narrowers.assert.panel(
        result.components[
          accessors.assembly(result).component.childIds(accessors.assembly(result).component.rootPanel().frontFaceId)[
            accessors.assembly(result).component.childIds(accessors.assembly(result).component.rootPanel().frontFaceId)
              .length - 1
          ]
        ],
      ).color,
    ).toBe('red')
  })

  it('generates component names from the current snapshot when reusing a readonly factory', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const modelFactory = createFactory()
    const params = { type: 'panel' as const, parentId: 'root-front', position: 'end' as const }
    const first = addComponent(createBaseOperationParams(source, { readonlyFactory: modelFactory }), params).assembly
    const second = addComponent(createBaseOperationParams(first, { readonlyFactory: modelFactory }), params).assembly
    const firstId = accessors
      .assembly(first)
      .component.childIds(accessors.assembly(first).component.rootPanel().frontFaceId)[
      accessors.assembly(first).component.childIds(accessors.assembly(first).component.rootPanel().frontFaceId).length -
        1
    ]
    const secondId = accessors
      .assembly(second)
      .component.childIds(accessors.assembly(second).component.rootPanel().frontFaceId)[
      accessors.assembly(second).component.childIds(accessors.assembly(second).component.rootPanel().frontFaceId)
        .length - 1
    ]
    expect(first.components[firstId]).toMatchObject({ type: 'panel', name: 'Panel 3' })
    expect(second.components[secondId]).toMatchObject({ type: 'panel', name: 'Panel 4' })
    expect(firstId).not.toBe(secondId)
    expect(source).toEqual(snapshot)
    expect(
      accessors.assembly(first).component.childIds(accessors.assembly(first).component.rootPanel().frontFaceId),
    ).not.toContain(secondId)
  })

  it('supplies the default opening, project stitching settings and requested color to the factory', () => {
    const source = fixture()
    const modelFactory = createFactory()
    const createComponent = vi.spyOn(modelFactory, 'createComponent')
    const result = addComponent(createBaseOperationParams(source, { readonlyFactory: modelFactory }), {
      parentId: 'cluster',
      type: 't-pocket',
      position: 'end',
      color: 'red',
    }).assembly
    const pocket = accessors
      .assembly(result)
      .component.tPocket(accessors.assembly(result).component.childIds('cluster')[0])
    expect(pocket).toMatchObject({ openingId: source.defaultPocketOpening, color: 'red', name: 'T-pocket 3' })
    expect(createComponent).toHaveBeenCalledWith(
      expect.objectContaining({
        forbiddenIds: getAssemblyIds(source),
        stitchingSettings: defaultStitchingSettings,
      }),
    )
  })

  it('does not create a component for an invalid insertion or missing parent', () => {
    const source = fixture()
    const modelFactory = createFactory()
    const createComponent = vi.spyOn(modelFactory, 'createComponent')
    const params = { parentId: 'root-front', type: 'panel' as const, position: -1 }
    expect(addComponent(createBaseOperationParams(source, { readonlyFactory: modelFactory }), params).assembly).toBe(
      source,
    )
    expect(
      () =>
        addComponent(createBaseOperationParams(source, { readonlyFactory: modelFactory }), {
          ...params,
          parentId: 'missing',
        }).assembly,
    ).toThrow('Missing parent')
    expect(createComponent).not.toHaveBeenCalled()
  })

  it('creates a hole with an unused hole name and keeps the source unchanged', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const modelFactory = createFactory()
    const createHole = vi.spyOn(modelFactory, 'createHole')
    const { assembly: result, holeId } = addHole(createBaseOperationParams(source, { readonlyFactory: modelFactory }), {
      targetId: 'panel',
    })
    expect(result.holes[result.holes.length - 1]).toMatchObject({ componentId: 'panel', name: 'Hole 2' })
    expect(holeId).toBe(result.holes[result.holes.length - 1].id)
    expect(createHole).toHaveBeenCalledWith(expect.objectContaining({ forbiddenIds: getAssemblyIds(source) }))
    expect(source).toEqual(snapshot)
  })

  it('does not create a hole for a pocket cluster', () => {
    const source = fixture()
    const modelFactory = createFactory()
    const createHole = vi.spyOn(modelFactory, 'createHole')
    expect(
      addHole(createBaseOperationParams(source, { readonlyFactory: modelFactory }), { targetId: 'cluster' }).assembly,
    ).toBe(source)
    expect(createHole).not.toHaveBeenCalled()
  })

  it('creates stitching for its target using all existing stitch names', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const modelFactory = createFactory()
    const { assembly: result, stitchLineId } = addStitchLine(
      createBaseOperationParams(source, { readonlyFactory: modelFactory }),
      {
        targetId: 'hole',
        targetType: 'hole',
      },
    )
    expect(stitchLineId).toBe(result.stitchLines[result.stitchLines.length - 1].id)
    expect(result.stitchLines[result.stitchLines.length - 1]).toMatchObject({
      ...defaultComponentBoundsStitchLine,
      type: 'component-bounds-stitch-line',
      targetId: 'hole',
      targetType: 'hole',
      name: 'Stitching 2',
    })
    expect(source).toEqual(snapshot)
  })

  describe.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])(
    'pocket stitching with opening facing %s',
    (orientation) => {
      it.each(['cluster', 'front'])('leaves the opening edge and its corners unstitched on %s', (targetId) => {
        const source = d.assembly({
          frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
          id: 'sub',
          root: d.rootPanel({ id: 'root' }),
          components: [
            d.pocketCluster({ id: 'cluster', orientation, children: ['front'] }),
            d.frontPocket({ id: 'front', openingId: 'opening' }),
          ],
          stitchLines: [d.componentBoundsStitchLine({ id: 'existing', targetType: 'component', targetId })],
        })
        const snapshot = structuredClone(source)
        const result = addStitchLine(createBaseOperationParams(source, { readonlyFactory: createFactory() }), {
          type: 'component-bounds-stitch-line',
          targetId,
          targetType: 'component',
        }).assembly
        expect(result.stitchLines[result.stitchLines.length - 1]).toMatchObject({
          type: 'component-bounds-stitch-line',
          targetId,
          targetType: 'component',
          top: orientation !== 'up',
          right: orientation !== 'right',
          bottom: orientation !== 'down',
          left: orientation !== 'left',
          topLeftCorner: orientation !== 'up' && orientation !== 'left',
          topRightCorner: orientation !== 'up' && orientation !== 'right',
          bottomRightCorner: orientation !== 'down' && orientation !== 'right',
          bottomLeftCorner: orientation !== 'down' && orientation !== 'left',
        })
        expect(result.stitchLines[0]).toBe(source.stitchLines[0])
        expect(source).toEqual(snapshot)
      })
    },
  )

  it.each(['root', 'panel'])('keeps every side and corner enabled when creating stitching on %s', (targetId) => {
    const result = addStitchLine(createBaseOperationParams(fixture(), { readonlyFactory: createFactory() }), {
      type: 'component-bounds-stitch-line',
      targetType: 'component',
      targetId,
    }).assembly
    expect(result.stitchLines[result.stitchLines.length - 1]).toMatchObject(defaultComponentBoundsStitchLine)
  })

  it('keeps every side and corner enabled when creating stitching on a front pocket hole', () => {
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [
        d.pocketCluster({ id: 'cluster', orientation: 'right', children: ['front'] }),
        d.frontPocket({ id: 'front', openingId: 'opening' }),
      ],
      holes: [d.hole({ id: 'hole', componentId: 'front' })],
    })
    const result = addStitchLine(createBaseOperationParams(source, { readonlyFactory: createFactory() }), {
      targetType: 'hole',
      targetId: 'hole',
    }).assembly
    expect(result.stitchLines[result.stitchLines.length - 1]).toMatchObject(defaultComponentBoundsStitchLine)
  })

  it.each(['cluster', 't-pocket'])('keeps T-pocket stitching defaults when creating stitching on %s', (targetId) => {
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      components: [
        d.pocketCluster({ id: 'cluster', orientation: 'right', children: ['t-pocket', 'front'] }),
        d.tPocket({ id: 't-pocket', openingId: 'opening' }),
        d.frontPocket({ id: 'front', openingId: 'opening' }),
      ],
    })
    const result = addStitchLine(createBaseOperationParams(source, { readonlyFactory: createFactory() }), {
      type: 't-pocket-stitch-line',
      targetType: 'component',
      targetId,
    }).assembly
    expect(result.stitchLines[result.stitchLines.length - 1]).toEqual({
      ...defaultTPocketStitchLine,
      type: 't-pocket-stitch-line',
      targetType: 'component',
      targetId,
      id: expect.any(String),
      name: expect.any(String),
    })
  })

  it('adds an opening using the current names without changing the default reference', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const { assembly: result, pocketOpeningId } = addPocketOpening(
      createBaseOperationParams(source, { readonlyFactory: createFactory() }),
      {
        type: 'straight',
      },
    )
    const added = Object.values(result.pocketOpenings).find(
      (opening) => !Object.prototype.hasOwnProperty.call(source.pocketOpenings, opening.id),
    )
    expect(added).toMatchObject({ type: 'straight', name: 'Straight 3' })
    expect(pocketOpeningId).toBe(added?.id)
    expect(result.defaultPocketOpening).toBe(source.defaultPocketOpening)
    expect(source).toEqual(snapshot)
  })

  it('creates a binding with its first field without changing the source', () => {
    const source = fixture()
    const snapshot = structuredClone(source)
    const {
      assembly: result,
      bindingId,
      bindingFieldId,
    } = addBinding(createBaseOperationParams(source, { readonlyFactory: createFactory() }), {
      type: 'equal-binding',
      field: { type: 'root-panel-binding-field', modelId: 'root', field: 'width' },
    })
    const binding = Object.values(result.bindings)[0]
    expect(bindingId).toBe(binding.id)
    expect(bindingFieldId).toBe(binding.fields[0].id)
    expect(binding).toMatchObject({
      type: 'equal-binding',
      fields: [{ type: 'root-panel-binding-field', modelId: 'root', field: 'width' }],
    })
    expect(binding.id).toMatch(/^equal-binding-/)
    expect(source).toEqual(snapshot)
    expect(source.bindings).toEqual({})
  })

  it('leaves the assembly unchanged if the first binding field is invalid', () => {
    const source = fixture()
    const result = addBinding(createBaseOperationParams(source, { readonlyFactory: createFactory() }), {
      type: 'equal-binding',
      field: { type: 'root-panel-binding-field', modelId: 'missing', field: 'width' },
    })
    expect(result.assembly).toBe(source)
    expect(result.bindingId).toBeUndefined()
    expect(result.bindingFieldId).toBeUndefined()
    expect(result.assembly.bindings).toEqual({})
  })

  it('adds and returns the new subproject while preserving the project snapshot', () => {
    const project = d.project({ id: 'project', subProjects: [fixture()] })
    const snapshot = structuredClone(project)
    const result = addAssembly(project, {
      modelFactory: createFactory(),
      faceNames: EN.project.editors.enums.components.rootPanelFaceName,
    })
    expect(result.project.subProjects).toEqual([...project.subProjects, result.assembly])
    expect(accessors.assembly(result.assembly).component.rootPanel().name).toBe('Assembly 2')
    expect(project).toEqual(snapshot)
  })
})
