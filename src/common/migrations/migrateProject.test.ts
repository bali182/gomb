import { describe, expect, it } from 'vitest'
import type { ProjectMigrationContextSchema } from '../schemas/migration'
import { d } from '../testData'
import { EN } from '../translations/en'
import { loadProjectFromContents } from '../utils/loadProjectFromContents'
import { migrateProject } from './migrateProject'
import { CURRENT_PROJECT_VERSION } from './project/migrations'

const context: ProjectMigrationContextSchema = { t: EN }

const fixture = () =>
  d.project({
    id: 'project',
    subProjects: [d.assembly({ id: 'assembly', root: d.rootPanel({ id: 'root' }) })],
  })

describe('migrateProject', () => {
  it.each(['missing', 'zero'])(
    'initializes a %s version and prunes the legacy field without mutating input',
    (kind) => {
      const project = fixture()
      const input = { ...project, version: '0.4.12' }
      if (kind === 'missing') {
        Reflect.deleteProperty(input, '$version')
      } else {
        input.$version = 0
      }
      const snapshot = structuredClone(input)
      expect(migrateProject(input, context)).toEqual(project)
      expect(input).toEqual(snapshot)
    },
  )

  it('preserves current project data and prunes unknown fields on a copy', () => {
    const project = fixture()
    const input = { ...project, version: 'not interpreted', extra: true }
    const snapshot = structuredClone(input)
    expect(migrateProject(input, context)).toEqual(project)
    expect(input).toEqual(snapshot)
  })

  it('rejects incomplete data instead of supplying defaults', () => {
    const input = fixture()
    Reflect.deleteProperty(input.colorSettings, 'threadColor')
    expect(() => migrateProject(input, context)).toThrow()
    expect(() => migrateProject({}, context)).toThrow()
  })

  it('rejects unsupported versions', () => {
    expect(() => migrateProject({ ...fixture(), $version: CURRENT_PROJECT_VERSION + 1 }, context)).toThrow()
  })

  it('uses the registry version for new projects and preserves them through save and reload', () => {
    const project = fixture()
    expect(project.$version).toBe(CURRENT_PROJECT_VERSION)
    const loaded = loadProjectFromContents(JSON.stringify(project), context)
    expect(loaded).toEqual(project)
    expect(loadProjectFromContents(JSON.stringify(loaded), context)).toEqual(project)
  })
})
