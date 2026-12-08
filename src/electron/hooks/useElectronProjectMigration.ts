import { useCallback, useState } from 'react'

import { toaster } from '../../common/components/Toaster'
import { useAsyncGuard } from '../../common/hooks/useAsyncGuard'
import { useLoadProject } from '../../common/hooks/useLoadProject'
import { useRecentProjectOperations } from '../../common/hooks/useRecentProjectOperations'
import { useTranslation } from '../../common/hooks/useTranslation'
import { Loadable } from '../../common/loadable'
import { CURRENT_PROJECT_VERSION } from '../../common/migrations/project/migrations'
import type { LoadableSchema } from '../../common/schemas/loadable'
import type { ProjectSchema } from '../../common/schemas/project'
import { isDefined } from '../../common/utils/isDefined'
import { electronApi } from '../electronApi'
import { saveProjectToFile } from '../utils/saveProjectToFile'

type UseElectronProjectMigrationParams = {
  filePath: string
  $version?: number
}

type UseElectronProjectMigrationResult = {
  migration: LoadableSchema<ProjectSchema>
  needsMigration: boolean
  isNewerVersion: boolean
  migrateProject: () => Promise<void>
}

export const useElectronProjectMigration = (
  params: UseElectronProjectMigrationParams,
): UseElectronProjectMigrationResult => {
  const { filePath, $version } = params
  const [migration, setMigration] = useState<LoadableSchema<ProjectSchema>>(Loadable.uninitialized())
  const { createGuard } = useAsyncGuard()
  const { loadProject } = useLoadProject()
  const { updateProjectVersion } = useRecentProjectOperations()
  const { t } = useTranslation()

  const migrateProject = useCallback(async (): Promise<void> => {
    if (migration.type === 'loading') {
      return
    }

    const runIfCurrent = createGuard()
    setMigration(Loadable.loading())

    try {
      const response = await electronApi.read({ filePath, type: 'read' })
      if (response.type === 'error') {
        throw new Error('Unable to read project')
      }

      const contents = runIfCurrent<string>(() => response.contents)
      if (!isDefined(contents)) {
        return
      }

      const input: unknown = JSON.parse(contents)
      const migratedProject = await loadProject({
        input,
        saveProject: (project: ProjectSchema): Promise<void> => saveProjectToFile(filePath, project),
      })

      if (!isDefined(migratedProject)) {
        return runIfCurrent<void>(() => {
          setMigration(Loadable.uninitialized())
        })
      }

      return runIfCurrent<void>(() => {
        updateProjectVersion(filePath, migratedProject.$version)
        setMigration(Loadable.loaded(migratedProject))
      })
    } catch (error) {
      return runIfCurrent<void>(() => {
        setMigration(Loadable.failed(error))
        toaster.create({ description: t.project.toast.migrationFailed, type: 'error', closable: true })
      })
    }
  }, [createGuard, filePath, loadProject, migration.type, t.project.toast.migrationFailed, updateProjectVersion])

  return {
    migration,
    needsMigration: $version !== CURRENT_PROJECT_VERSION,
    isNewerVersion: isDefined($version) && $version > CURRENT_PROJECT_VERSION,
    migrateProject,
  }
}
