import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'

/**
 * Introduce global settings schema versioning.
 *
 * Schema changes:
 * - Added required field `GlobalSettingsSchema.$version` (`number`).
 */
export const v001_initializeVersion: MigrationSchema<GlobalSettingsMigrationContextSchema> = {
  $version: 1,
  migrate: (input) => {
    input.$version = 1
  },
}
