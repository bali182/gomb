import { useEffect, type FC } from 'react'
import { useParams } from 'react-router'

import { useOptionalSubProject } from '../../../common/hooks/useOptionalSubProject'
import { useProject } from '../../../common/hooks/useProject'
import { useRecentProjectOperations } from '../../../common/hooks/useRecentProjectOperations'
import { isDefined } from '../../../common/utils/isDefined'
import type { WebSubProjectRouteParamsSchema } from '../../schemas/webRouteParams'
import { WebEditorContent } from '../WebEditorContent'

export const WebSubProjectRoute: FC = () => {
  const { projectId, subProjectId } = useParams<WebSubProjectRouteParamsSchema>()
  const { subProject } = useOptionalSubProject()
  const { project } = useProject()
  const { markOpened } = useRecentProjectOperations()
  const subProjectExists = isDefined(subProject)

  useEffect(() => {
    if (!subProjectExists || !isDefined(projectId) || !isDefined(subProjectId)) {
      return
    }

    markOpened(projectId, project.$version, subProjectId)
  }, [subProjectExists, markOpened, projectId, project.$version, subProjectId])

  return <WebEditorContent subProjectId={subProjectId} />
}
