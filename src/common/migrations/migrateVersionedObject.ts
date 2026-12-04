import type { MigrationSchema } from '../schemas/migration'
import { isRecord } from '../utils/isRecord'

export const migrateVersionedObject = <Context>(
  input: unknown,
  migrations: readonly MigrationSchema<Context>[],
  context: Context,
): Record<string, unknown> => {
  if (!isRecord(input)) {
    throw new Error('Expected object')
  }

  const version = Object.prototype.hasOwnProperty.call(input, '$version') ? input.$version : 0
  const migrationIndex = migrations.findIndex((migration) => migration.$version === version)
  if (version !== 0 && migrationIndex === -1) {
    throw new Error('Unsupported migration version')
  }

  const output = structuredClone(input)
  const pendingMigrations = migrations.slice(version === 0 ? 0 : migrationIndex + 1)

  for (const migration of pendingMigrations) {
    migration.migrate(output, context)
    if (output.$version !== migration.$version) {
      throw new Error(`Migration did not set version ${migration.$version}`)
    }
  }

  return output
}
