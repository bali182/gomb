import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { useGlobalSettings } from '../../common/hooks/useGlobalSettings'
import { useTranslation } from '../../common/hooks/useTranslation'
import type { RecentProjectVisualisationSchema } from '../../common/schemas/recentProject'
import { isDefined } from '../../common/utils/isDefined'
import { projectsAtom } from '../state/projectsAtom'
import { webAppRoutes } from '../webAppRoutes'

export const useWebRecentProjects = (): RecentProjectVisualisationSchema[] => {
  const projects = useAtomValue(projectsAtom)
  const { settings } = useGlobalSettings()
  const { t } = useTranslation()

  return useMemo<RecentProjectVisualisationSchema[]>(() => {
    return projects
      .filter((project): boolean => isDefined(settings.recentProjects[project.id]))
      .map((project): RecentProjectVisualisationSchema => {
        const recentProject = settings.recentProjects[project.id]
        return {
          formattedLastOpenedAt: t.formatters.timeago(recentProject.lastOpenedAt),
          id: project.id,
          label: project.name,
          link: webAppRoutes.project(project.id),
          $version: recentProject.$version,
          lastOpenedAt: recentProject.lastOpenedAt,
        }
      })
      .sort((left, right): number => right.lastOpenedAt - left.lastOpenedAt)
  }, [projects, settings.recentProjects, t.formatters])
}
