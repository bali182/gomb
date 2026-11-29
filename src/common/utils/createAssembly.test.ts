import { describe, expect, it } from 'vitest'
import { d } from '../testData'
import { EN } from '../translations/en'
import { HU } from '../translations/hu'
import { accessors } from './accessors'
import { createAssembly } from './createAssembly'
import { createProject } from './createProject'
import { NameGenerator } from './factory/NameGenerator'
import { ReadonlyModelObjectFactory } from './factory/ReadonlyModelObjectFactory'
import { IdGenerator } from './random/IdGenerator'

import { vi } from 'vitest'

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN.defaultNames))

describe('createAssembly', () => {
  it('creates a root and straight default with factory-generated names', () => {
    const project = createProject('Project')
    const snapshot = structuredClone(project)
    const forbid = vi.spyOn(IdGenerator.prototype, 'getAndForbid')
    try {
      const assembly = createAssembly({
        project,
        modelFactory,
        faceNames: EN.project.editors.enums.components.rootPanelFaceName,
      })
      expect(assembly.bindings).toEqual({})
      const accessor = accessors.assembly(assembly).component
      const root = accessor.rootPanel()
      expect(accessor.rootPanelFace(root.frontFaceId).name).toBe('Front face')
      expect(accessor.rootPanelFace(root.backFaceId).name).toBe('Back face')
      expect(assembly.id).toMatch(/^assembly-/)
      expect(assembly.root).toMatch(/^root-panel-/)
      expect(assembly.defaultPocketOpening).toMatch(/^straight-pocket-opening-/)
      expect(assembly.components[assembly.root]).toMatchObject({ type: 'root-panel', name: 'Module 1' })
      expect(assembly.pocketOpenings[assembly.defaultPocketOpening]).toEqual({
        id: assembly.defaultPocketOpening,
        name: 'Straight 1',
        type: 'straight',
      })
      expect(forbid).not.toHaveBeenCalled()
      expect(project).toEqual(snapshot)
    } finally {
      forbid.mockRestore()
    }
  })

  it('uses root names across subprojects and current project stitching settings', () => {
    const project = d.project({
      id: 'project',
      subProjects: [
        d.assembly({ id: 'first', root: d.rootPanel({ id: 'root1', name: 'Module 1' }) }),
        d.assembly({ id: 'second', root: d.rootPanel({ id: 'root2', name: 'Module 2' }) }),
      ],
    })
    const createRoot = vi.spyOn(modelFactory, 'createRootPanel')
    try {
      const assembly = createAssembly({
        project,
        modelFactory,
        faceNames: EN.project.editors.enums.components.rootPanelFaceName,
      })
      expect(accessors.assembly(assembly).component.rootPanel().name).toBe('Module 3')
      expect(createRoot).toHaveBeenCalledWith(expect.objectContaining({ stitchingSettings: project.stitchingSettings }))
    } finally {
      createRoot.mockRestore()
    }
  })
})

it('creates independent straight defaults using the factory language', () => {
  const first = createAssembly({
    project: createProject('Project'),
    modelFactory: new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(HU.defaultNames)),
    faceNames: HU.project.editors.enums.components.rootPanelFaceName,
  })
  const second = createAssembly({
    project: createProject('Project'),
    modelFactory: new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN.defaultNames)),
    faceNames: EN.project.editors.enums.components.rootPanelFaceName,
  })
  expect(first.defaultPocketOpening).not.toBe(second.defaultPocketOpening)
  expect(accessors.assembly(first).pocketOpening.defaultOpening()).toEqual({
    id: first.defaultPocketOpening,
    name: 'Egyenes 1',
    type: 'straight',
  })
  expect(first.pocketOpenings[first.defaultPocketOpening]).not.toBe(second.pocketOpenings[second.defaultPocketOpening])
})

it('uses localized face names without root names or numbering', () => {
  const assembly = createAssembly({
    project: createProject('Project'),
    modelFactory: new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(HU.defaultNames)),
    faceNames: HU.project.editors.enums.components.rootPanelFaceName,
  })
  const accessor = accessors.assembly(assembly).component
  const root = accessor.rootPanel()
  expect(accessor.rootPanelFace(root.frontFaceId).name).toBe('Előoldal')
  expect(accessor.rootPanelFace(root.backFaceId).name).toBe('Hátoldal')
})
