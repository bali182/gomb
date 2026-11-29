import typia from 'typia'
import { describe, expect, it, vi } from 'vitest'
import type { ProjectMigratorSchema } from '../schemas/migration'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { AssemblySchema } from '../schemas/subProject'
import type { DeepPartialSchema } from '../schemas/utils'
import { d } from '../testData'
import { EN } from '../translations/en'
import { NameGenerator } from '../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../utils/factory/ReadonlyModelObjectFactory'
import { narrowers } from '../utils/narrowers'
import { IdGenerator } from '../utils/random/IdGenerator'
import { createProjectMigration } from './createProjectMigration'

const modelFactory = new ReadonlyModelObjectFactory(new IdGenerator(), new NameGenerator(EN.defaultNames))

const createMigrator = (): ProjectMigratorSchema => ({
  project: (input) => input,
  subProject: (input) => input,
  colorSettings: (input) => input,
  stitchingSettings: (input) => input,
  rootPanelFace: (input) => input,
  rootPanel: (input) => input,
  panel: (input) => input,
  guide: (input) => input,
  pocketCluster: (input) => input,
  frontPocket: (input) => input,
  tPocket: (input) => input,
  straightPocketOpening: (input) => input,
  recessedPocketOpening: (input) => input,
  slantedPocketOpening: (input) => input,
  opticalIllusionPocketOpening: (input) => input,
  hole: (input) => input,
  componentBoundsStitchLine: (input) => input,
  tPocketStitchLine: (input) => input,
})

const fixture = () => {
  const types: PocketOpeningSchema['type'][] = ['straight', 'recessed', 'slanted', 'optical-illusion']
  const openings = types.map((type) => ({ ...modelFactory.createPocketOpening({ type: type }), id: type, name: type }))
  const subProject = d.assembly({ id: 'sub', root: d.rootPanel({ id: 'root' }), pocketOpenings: openings })
  return { project: d.project({ id: 'project', subProjects: [subProject] }), openings }
}

const context = { t: EN }

describe('createProjectMigration opening traversal', () => {
  it('dispatches every opening to its typed callback with the existing context', () => {
    const migrator = createMigrator()
    const callbacks = [
      vi.spyOn(migrator, 'straightPocketOpening'),
      vi.spyOn(migrator, 'recessedPocketOpening'),
      vi.spyOn(migrator, 'slantedPocketOpening'),
      vi.spyOn(migrator, 'opticalIllusionPocketOpening'),
    ]
    const { project, openings } = fixture()
    createProjectMigration(migrator)(project, context)
    for (const [index, callback] of callbacks.entries()) {
      expect(callback).toHaveBeenCalledWith(openings[index], context)
    }
  })

  it('retains record keys and returns the typed callback result without mutating the input', () => {
    const migrator = createMigrator()
    vi.spyOn(migrator, 'recessedPocketOpening').mockImplementation((input) => ({ ...input, recessDepth: 27 }))
    const { project } = fixture()
    const snapshot = structuredClone(project)
    const result = createProjectMigration(migrator)(project, context)
    expect(
      typia.assert<DeepPartialSchema<AssemblySchema>>(result.subProjects?.[0]).pocketOpenings?.recessed,
    ).toMatchObject({ id: 'recessed', recessDepth: 27 })
    expect(project).toEqual(snapshot)
  })

  it.each(['missing', 'unknown'])('rejects a %s opening type', (kind) => {
    const { project } = fixture()
    const opening = narrowers.assert.assembly(project.subProjects[0]).pocketOpenings.recessed
    if (kind === 'missing') {
      Reflect.deleteProperty(opening, 'type')
    } else {
      Reflect.set(opening, 'type', 'unknown')
    }
    expect(() => createProjectMigration(createMigrator())(project, context)).toThrow('Unknown pocket opening type')
  })
})
