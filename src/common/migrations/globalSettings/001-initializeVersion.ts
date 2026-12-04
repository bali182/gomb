import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'

export const initializeVersion: MigrationSchema<GlobalSettingsMigrationContextSchema> = {
  $version: 1,
  migrate: (input) => {
    input.$version = 1
  },
}
