import { useEffect, type FC } from 'react'
import { Navigate } from 'react-router'

import { useGlobalSettings } from '../../../common/hooks/useGlobalSettings'
import { useProject } from '../../../common/hooks/useProject'
import { useRecentProjectOperations } from '../../../common/hooks/useRecentProjectOperations'
import { isDefined } from '../../../common/utils/isDefined'
import { webAppRoutes } from '../../webAppRoutes'
import { WebEditorContent } from '../WebEditorContent'

export const WebProjectIndexRoute: FC = () => {
  const { project, accessor } = useProject()
  const { settings } = useGlobalSettings()
  const { markOpened } = useRecentProjectOperations()
  const lastSubProjectId = settings.recentProjects[project.id]?.lastSubProjectId
  const lastSubProject = isDefined(lastSubProjectId) ? accessor.optional.subProject(lastSubProjectId) : undefined
  const subProject = lastSubProject ?? project.subProjects[0]

  useEffect(() => {
    if (project.subProjects.length !== 0) {
      return
    }

    markOpened(project.id, project.$version)
  }, [markOpened, project.id, project.$version, project.subProjects.length])

  if (isDefined(subProject)) {
    return <Navigate replace to={webAppRoutes.subProject(project.id, subProject.id)} />
  }

  return <WebEditorContent subProjectId={undefined} />
}
