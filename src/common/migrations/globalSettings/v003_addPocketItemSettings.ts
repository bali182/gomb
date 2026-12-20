import { query } from 'jsonpathly'
import type { GlobalSettingsMigrationContextSchema, MigrationSchema } from '../../schemas/migration'
import { isRecord } from '../../utils/isRecord'

/**
 * Initialize the pocket contents section and default creation orientation.
 *
 * Schema changes:
 * - Added TreeSectionsSettingsSchema.pocketItems (TreeSectionStateSchema).
 * - Added EditSettingSchema.pocketItemOrientation ('landscape' | 'portrait').
 */
export const v003_addPocketItemSettings: MigrationSchema<GlobalSettingsMigrationContextSchema> = {
  $version: 3,
  migrate: (input) => {
    const results = query(input, '$.ui.treeSections', { returnArray: true })
    const treeSections = Array.isArray(results) ? results.filter(isRecord)[0] : undefined
    if (!isRecord(treeSections) || !isRecord(input.edit)) {
      throw new Error('Cannot migrate global settings: expected tree section and edit settings')
    }
    treeSections.pocketItems = { open: false, size: 1 }
    input.edit.pocketItemOrientation = 'landscape'
    input.$version = 3
  },
}
