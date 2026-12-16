import { defaultExportParams } from '../defaultStates'
import { CURRENT_GLOBAL_SETTINGS_VERSION } from '../migrations/globalSettings/migrations'
import type { AppSettingsSchema, GlobalSettingsSchema } from '../schemas/settings'

export const createDefaultGlobalSettings = ({ language, theme }: AppSettingsSchema): GlobalSettingsSchema => {
  return {
    $version: CURRENT_GLOBAL_SETTINGS_VERSION,
    app: {
      theme,
      language,
    },
    ui: {
      splitterSizes: ['auto', '350px'],
      treeSections: {
        components: { open: true, size: 1 },
        pocketItems: { open: false, size: 1 },
        openings: { open: false, size: 1 },
        bindings: { open: false, size: 1 },
      },
    },
    edit: {
      addBaseColor: false,
      pocketItemOrientation: 'landscape',
      step: 1,
    },
    export: defaultExportParams,
    recentProjects: {},
    view: {
      scale: 1,
      componentDimensionsVisible: false,
      pocketItemsVisible: true,
      stitchCountVisible: false,
      stitchHolesVisible: true,
      stitchHoleFootprintVisible: false,
      stitchLinesVisible: true,
      stitchesVisible: true,
    },
  }
}
