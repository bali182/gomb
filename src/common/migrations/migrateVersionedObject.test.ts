import { afterEach, describe, expect, it, vi } from 'vitest'
import type {
  GlobalSettingsMigrationContextSchema,
  MigrationSchema,
  ProjectMigrationContextSchema,
} from '../schemas/migration'
import { EN } from '../translations/en'
import { createDefaultGlobalSettings } from '../utils/createDefaultGlobalSettings'
import { isRecord } from '../utils/isRecord'
import { v001_initializeVersion as v001_initializeGlobalSettingsVersion } from './globalSettings/v001_initializeVersion'
import { migrateVersionedObject } from './migrateVersionedObject'
import { v001_initializeVersion } from './project/v001_initializeVersion'

const context: ProjectMigrationContextSchema = { t: EN }
const settingsContext: GlobalSettingsMigrationContextSchema = {
  defaults: createDefaultGlobalSettings({ language: 'en-GB', theme: 'dark' }),
}

const renameWidth: MigrationSchema<ProjectMigrationContextSchema> = {
  $version: 2,
  migrate: (input) => {
    if (!isRecord(input.panel)) {
      throw new Error('Expected panel object')
    }
    input.panel.size = input.panel.width
    delete input.panel.width
    input.$version = 2
  },
}

const doubleSize: MigrationSchema<ProjectMigrationContextSchema> = {
  $version: 3,
  migrate: (input) => {
    if (!isRecord(input.panel) || typeof input.panel.size !== 'number') {
      throw new Error('Expected panel size')
    }
    input.panel.size *= 2
    input.$version = 3
  },
}

const migrations: readonly MigrationSchema<ProjectMigrationContextSchema>[] = [
  v001_initializeVersion,
  renameWidth,
  doubleSize,
]

afterEach(() => {
  vi.restoreAllMocks()
})

describe('initial migrations', () => {
  it('only sets the first project version', () => {
    const input = { version: 'legacy', panel: { width: 10 } }
    v001_initializeVersion.migrate(input, context)
    expect(input).toEqual({ version: 'legacy', panel: { width: 10 }, $version: 1 })
  })

  it('only sets the first settings version', () => {
    const input = { version: 'legacy', app: { theme: 'light' } }
    v001_initializeGlobalSettingsVersion.migrate(input, settingsContext)
    expect(input).toEqual({ version: 'legacy', app: { theme: 'light' }, $version: 1 })
  })
})

describe('migrateVersionedObject', () => {
  it('supplies translations to a project migration that fills a name', () => {
    const fillName: MigrationSchema<ProjectMigrationContextSchema> = {
      $version: 2,
      migrate: (input, stepContext) => {
        input.name = stepContext.t.app.title
        input.$version = 2
      },
    }
    expect(migrateVersionedObject({}, [v001_initializeVersion, fillName], context)).toEqual({
      $version: 2,
      name: EN.app.title,
    })
  })

  it('supplies the separate defaults context to a settings migration', () => {
    const fillTheme: MigrationSchema<GlobalSettingsMigrationContextSchema> = {
      $version: 2,
      migrate: (input, stepContext) => {
        input.theme = stepContext.defaults.app.theme
        input.$version = 2
      },
    }
    expect(migrateVersionedObject({}, [v001_initializeGlobalSettingsVersion, fillTheme], settingsContext)).toEqual({
      $version: 2,
      theme: 'dark',
    })
  })

  it.each([{}, { $version: 0 }])('runs the complete chain from %j', (version) => {
    const input = { ...version, panel: { width: 10 } }
    const snapshot = structuredClone(input)
    const result = migrateVersionedObject(input, migrations, context)
    expect(result).toEqual({ $version: 3, panel: { size: 20 } })
    expect(input).toEqual(snapshot)
    expect(result).not.toBe(input)
  })

  it('starts after the recorded migration and lets later steps consume earlier results', () => {
    expect(migrateVersionedObject({ $version: 2, panel: { size: 10 } }, migrations, context)).toEqual({
      $version: 3,
      panel: { size: 20 },
    })
  })

  it('clones once and passes the same working object and context through all steps', () => {
    const inputs: Record<string, unknown>[] = []
    const contexts: ProjectMigrationContextSchema[] = []
    const steps = migrations.map(
      (migration): MigrationSchema<ProjectMigrationContextSchema> => ({
        $version: migration.$version,
        migrate: (input, stepContext) => {
          inputs.push(input)
          contexts.push(stepContext)
          migration.migrate(input, stepContext)
        },
      }),
    )
    const clone = vi.spyOn(globalThis, 'structuredClone')
    const original = { panel: { width: 10 } }
    const result = migrateVersionedObject(original, steps, context)
    expect(clone).toHaveBeenCalledTimes(1)
    expect(inputs).toHaveLength(3)
    for (const input of inputs) {
      expect(input).toBe(result)
    }
    for (const stepContext of contexts) {
      expect(stepContext).toBe(context)
    }
    expect(original.panel.width).toBe(10)
  })

  it('runs no steps at the current version but still returns a deep copy', () => {
    const migrate = vi.fn()
    const input = { $version: 1, panel: { width: 10 } }
    const result = migrateVersionedObject(input, [{ $version: 1, migrate }], context)
    expect(migrate).not.toHaveBeenCalled()
    expect(result).toEqual(input)
    expect(result).not.toBe(input)
    expect(result.panel).not.toBe(input.panel)
  })

  it.each(['1', null, undefined, true, -1, 1.5, 4, NaN, Infinity, {}, []])(
    'rejects an unregistered version: %j',
    (version) => {
      expect(() => migrateVersionedObject({ $version: version }, migrations, context)).toThrow(
        'Unsupported migration version',
      )
    },
  )

  it.each([null, undefined, [], 1, 'project'])('rejects a non-object root: %j', (input) => {
    expect(() => migrateVersionedObject(input, migrations, context)).toThrow('Expected object')
  })

  it('rejects a step that does not advance to its declared version', () => {
    const invalid: MigrationSchema<ProjectMigrationContextSchema> = { $version: 2, migrate: () => {} }
    expect(() => migrateVersionedObject({ $version: 1 }, [v001_initializeVersion, invalid], context)).toThrow(
      'Migration did not set version 2',
    )
  })

  it('preserves the original after a step mutates nested data and fails', () => {
    const input = { $version: 1, panel: { width: 10 } }
    const failure: MigrationSchema<ProjectMigrationContextSchema> = {
      $version: 3,
      migrate: (working) => {
        if (isRecord(working.panel)) {
          working.panel.size = 999
        }
        throw new Error('Cannot migrate')
      },
    }
    expect(() => migrateVersionedObject(input, [v001_initializeVersion, renameWidth, failure], context)).toThrow(
      'Cannot migrate',
    )
    expect(input).toEqual({ $version: 1, panel: { width: 10 } })
  })
})
