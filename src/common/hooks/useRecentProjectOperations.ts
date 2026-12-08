import { useCallback, useMemo } from 'react'

import type { RecentProjectSchema } from '../schemas/recentProject'
import { isDefined } from '../utils/isDefined'
import { useGlobalSettings } from './useGlobalSettings'

export type UseRecentProjectOperationsOutput = {
  markOpened: (key: string, $version: number, subProjectId?: string) => void
  updateProjectVersion: (key: string, $version: number) => void
  removeRecentProject: (key: string) => void
}

export const useRecentProjectOperations = (): UseRecentProjectOperationsOutput => {
  const { setRecentProjects, setSettings } = useGlobalSettings()

  const markOpened = useCallback(
    (key: string, $version: number, subProjectId?: string): void => {
      const recentProject: RecentProjectSchema = {
        $version,
        lastOpenedAt: Date.now(),
        ...(isDefined(subProjectId) ? { lastSubProjectId: subProjectId } : {}),
      }

      setRecentProjects({ [key]: recentProject })
    },
    [setRecentProjects],
  )

  const updateProjectVersion = useCallback(
    (key: string, $version: number): void => {
      setSettings((current) => {
        const recentProject = current.recentProjects[key]
        if (!isDefined(recentProject) || recentProject.$version === $version) {
          return current
        }
        return {
          ...current,
          recentProjects: { ...current.recentProjects, [key]: { ...recentProject, $version } },
        }
      })
    },
    [setSettings],
  )

  const removeRecentProject = useCallback(
    (key: string): void => {
      setSettings((current) => {
        const remainingRecentProjects = { ...current.recentProjects }
        delete remainingRecentProjects[key]

        return { ...current, recentProjects: remainingRecentProjects }
      })
    },
    [setSettings],
  )

  return useMemo<UseRecentProjectOperationsOutput>(
    () => ({ markOpened, removeRecentProject, updateProjectVersion }),
    [markOpened, removeRecentProject, updateProjectVersion],
  )
}
