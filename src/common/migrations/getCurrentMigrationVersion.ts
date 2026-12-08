import type { MigrationSchema } from '../schemas/migration'

export const getCurrentMigrationVersion = (migrations: readonly MigrationSchema<unknown>[]): number => {
  return migrations[migrations.length - 1].$version
}
