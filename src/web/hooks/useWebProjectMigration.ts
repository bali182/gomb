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
import { useProjects } from './useProjects'

type UseWebProjectMigrationParams = {
  projectId: string
  $version?: number
}

type UseWebProjectMigrationResult = {
  migration: LoadableSchema<ProjectSchema>
  needsMigration: boolean
  isNewerVersion: boolean
  migrateProject: () => Promise<void>
}

export const useWebProjectMigration = (params: UseWebProjectMigrationParams): UseWebProjectMigrationResult => {
  const { projectId, $version } = params
  const [migration, setMigration] = useState<LoadableSchema<ProjectSchema>>(Loadable.uninitialized())
  const { createGuard } = useAsyncGuard()
  const { loadProject } = useLoadProject()
  const { updateProjectVersion } = useRecentProjectOperations()
  const { getProjectById, updateProject } = useProjects()
  const { t } = useTranslation()

  const migrateProject = useCallback(async (): Promise<void> => {
    if (migration.type === 'loading') {
      return
    }

    const runIfCurrent = createGuard()
    setMigration(Loadable.loading())

    try {
      const migratedProject = await loadProject({
        input: getProjectById(projectId),
        saveProject: async (project: ProjectSchema): Promise<void> => {
          updateProject(project)
        },
      })

      if (!isDefined(migratedProject)) {
        return runIfCurrent<void>(() => {
          setMigration(Loadable.uninitialized())
        })
      }

      return runIfCurrent<void>(() => {
        updateProjectVersion(projectId, migratedProject.$version)
        setMigration(Loadable.loaded(migratedProject))
      })
    } catch (error) {
      return runIfCurrent<void>(() => {
        setMigration(Loadable.failed(error))
        toaster.create({ description: t.project.toast.migrationFailed, type: 'error', closable: true })
      })
    }
  }, [
    createGuard,
    getProjectById,
    loadProject,
    migration.type,
    projectId,
    t.project.toast.migrationFailed,
    updateProject,
    updateProjectVersion,
  ])

  return {
    migration,
    needsMigration: $version !== CURRENT_PROJECT_VERSION,
    isNewerVersion: isDefined($version) && $version > CURRENT_PROJECT_VERSION,
    migrateProject,
  }
}
