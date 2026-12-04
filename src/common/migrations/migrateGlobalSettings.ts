import type { GlobalSettingsMigrationContextSchema } from '../schemas/migration'
import type { GlobalSettingsSchema } from '../schemas/settings'
import { assertAndPruneGlobalSettingsSchema } from '../typia'
import { GLOBAL_SETTINGS_MIGRATIONS } from './globalSettings/migrations'
import { migrateVersionedObject } from './migrateVersionedObject'

export const migrateGlobalSettings = (
  input: unknown,
  context: GlobalSettingsMigrationContextSchema,
): GlobalSettingsSchema => {
  return assertAndPruneGlobalSettingsSchema(migrateVersionedObject(input, GLOBAL_SETTINGS_MIGRATIONS, context))
}
