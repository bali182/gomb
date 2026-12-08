import type { TranslationSchema } from '../translations/translationSchema'
import type { GlobalSettingsSchema } from './settings'

export type MigrationSchema<Context> = {
  $version: number
  migrate(input: Record<string, unknown>, context: Context): void
}

export type ProjectMigrationContextSchema = {
  t: TranslationSchema
}

export type GlobalSettingsMigrationContextSchema = {
  defaults: GlobalSettingsSchema
}
