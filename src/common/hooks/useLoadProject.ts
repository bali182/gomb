import { useCallback } from 'react'
import { useProjectLoadingContext } from '../contexts/ProjectLoadingContext'
import { migrateProject } from '../migrations/migrateProject'
import { CURRENT_PROJECT_VERSION } from '../migrations/project/migrations'
import type { ProjectSchema } from '../schemas/project'
import { assertProjectReferenceSchema } from '../typia'
import { isDefined } from '../utils/isDefined'
import { useAsyncGuard } from './useAsyncGuard'
import { useTranslation } from './useTranslation'

type LoadProjectOptions = {
  input: unknown
  skipMigrationConfirmation?: boolean
  forceSave?: boolean
  prepareProject?: (project: ProjectSchema) => ProjectSchema
  saveProject: (project: ProjectSchema) => Promise<void>
}

type UseLoadProjectOutput = {
  loadProject: (options: LoadProjectOptions) => Promise<ProjectSchema | undefined>
}

export const useLoadProject = (): UseLoadProjectOutput => {
  const { confirmMigration, rejectNewerVersion } = useProjectLoadingContext()
  const { t } = useTranslation()
  const { createGuard } = useAsyncGuard()

  const loadProject = useCallback(
    async ({
      input,
      skipMigrationConfirmation = false,
      forceSave = false,
      prepareProject,
      saveProject,
    }: LoadProjectOptions): Promise<ProjectSchema | undefined> => {
      const runIfCurrent = createGuard()
      const reference = assertProjectReferenceSchema(input)
      const version = reference.$version ?? 0
      if (version > CURRENT_PROJECT_VERSION) {
        await rejectNewerVersion(reference)
        return undefined
      }
      const needsMigration = version !== CURRENT_PROJECT_VERSION
      if (needsMigration && !skipMigrationConfirmation) {
        const confirmed = await confirmMigration(reference)
        if (!confirmed) {
          return undefined
        }
      }
      const preparedProject = runIfCurrent<ProjectSchema>(() => {
        const project = migrateProject(input, { t })
        return isDefined(prepareProject) ? prepareProject(project) : project
      })

      if (!isDefined(preparedProject)) {
        return undefined
      }

      if (needsMigration || forceSave) {
        await saveProject(preparedProject)
      }

      return runIfCurrent<ProjectSchema>(() => preparedProject)
    },
    [confirmMigration, createGuard, rejectNewerVersion, t],
  )

  return { loadProject }
}
