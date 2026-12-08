import { useEffect, useEffectEvent, useMemo, useState } from 'react'

import { useAsyncGuard } from '../../common/hooks/useAsyncGuard'
import { useGlobalSettings } from '../../common/hooks/useGlobalSettings'
import { useTranslation } from '../../common/hooks/useTranslation'
import { Loadable } from '../../common/loadable'
import type { LoadableSchema } from '../../common/schemas/loadable'
import type { RecentProjectSchema, RecentProjectVisualisationSchema } from '../../common/schemas/recentProject'
import { isDefined } from '../../common/utils/isDefined'
import { electronApi } from '../electronApi'
import { electronAppRoutes } from '../electronAppRoutes'

export const useElectronRecentProjects = (): LoadableSchema<RecentProjectVisualisationSchema[]> => {
  const { settings } = useGlobalSettings()
  const { t } = useTranslation()

  const candidates = useMemo<RecentProjectVisualisationSchema[]>(() => {
    const recentProjectEntries: Array<[string, RecentProjectSchema]> = Object.entries(settings.recentProjects)
    return recentProjectEntries
      .map(([filePath, recentProject]: [string, RecentProjectSchema]): RecentProjectVisualisationSchema => {
        return {
          $version: recentProject.$version,
          formattedLastOpenedAt: t.formatters.timeago(recentProject.lastOpenedAt),
          id: filePath,
          label: filePath,
          link: isDefined(recentProject.lastSubProjectId)
            ? electronAppRoutes.subProject(filePath, recentProject.lastSubProjectId)
            : electronAppRoutes.project(filePath),
          lastOpenedAt: recentProject.lastOpenedAt,
        }
      })
      .sort((left, right): number => right.lastOpenedAt - left.lastOpenedAt)
  }, [settings.recentProjects, t.formatters])

  return useExistingElectronRecentProjects(candidates)
}

const useExistingElectronRecentProjects = (
  candidates: RecentProjectVisualisationSchema[],
): LoadableSchema<RecentProjectVisualisationSchema[]> => {
  const { createGuard } = useAsyncGuard()
  const [recentProjects, setRecentProjects] = useState<LoadableSchema<RecentProjectVisualisationSchema[]>>(() =>
    Loadable.uninitialized(),
  )

  const loadRecentProjects = useEffectEvent(async (): Promise<void> => {
    const runIfCurrent = createGuard()

    setRecentProjects((current) =>
      Loadable.hasValue(current) ? Loadable.loadingWith(current.data) : Loadable.loading(),
    )

    const filePaths = candidates.map((candidate): string => candidate.id)
    const response = await electronApi.findExistingFilePaths({ filePaths, type: 'find-existing-file-paths' })

    if (response.type === 'error') {
      return runIfCurrent<void>(() => {
        setRecentProjects(Loadable.failed(response))
      })
    }

    const existingFilePaths = new Set(response.filePaths)
    const existingRecentProjects = candidates.filter((candidate) => existingFilePaths.has(candidate.id))

    return runIfCurrent<void>(() => {
      setRecentProjects(Loadable.loaded(existingRecentProjects))
    })
  })

  useEffect(() => {
    loadRecentProjects()
  }, [candidates])

  return recentProjects
}
