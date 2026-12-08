import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'

/**
 * Store project versions in recent entries.
 *
 * Schema changes:
 * - Added optional field `RecentProjectSchema.$version` (`number`).
 */
export const v002_addRecentProjectVersion: MigrationSchema<GlobalSettingsMigrationContextSchema> = {
  $version: 2,
  migrate: (input) => {
    input.$version = 2
  },
}
