import type { MigrationSchema, ProjectMigrationContextSchema } from '../../schemas/migration'

export const initializeVersion: MigrationSchema<ProjectMigrationContextSchema> = {
  $version: 1,
  migrate: (input) => {
    input.$version = 1
  },
}
