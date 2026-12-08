import type { MigrationSchema, ProjectMigrationContextSchema } from '../../schemas/migration'

/**
 * Introduce project schema versioning.
 *
 * Schema changes:
 * - Added required field `ProjectSchema.$version` (`number`).
 */
export const v001_initializeVersion: MigrationSchema<ProjectMigrationContextSchema> = {
  $version: 1,
  migrate: (input) => {
    input.$version = 1
  },
}
