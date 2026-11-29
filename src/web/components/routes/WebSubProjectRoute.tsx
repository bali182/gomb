import { useEffect, type FC } from 'react'
import { useParams } from 'react-router'
import { SubProjectComputationState } from '../../../common/components/SubProjectComputationState'

import { useOptionalSubProject } from '../../../common/hooks/useOptionalSubProject'
import { useRecentProjectOperations } from '../../../common/hooks/useRecentProjectOperations'
import { isDefined } from '../../../common/utils/isDefined'
import type { WebSubProjectRouteParamsSchema } from '../../schemas/webRouteParams'
import { WebEditorContent } from '../WebEditorContent'

export const WebSubProjectRoute: FC = () => {
  const { projectId, subProjectId } = useParams<WebSubProjectRouteParamsSchema>()
  const { subProject } = useOptionalSubProject()
  const { markOpened } = useRecentProjectOperations()
  const subProjectExists = isDefined(subProject)

  useEffect(() => {
    if (!subProjectExists || !isDefined(projectId) || !isDefined(subProjectId)) {
      return
    }

    markOpened(projectId, subProjectId)
  }, [subProjectExists, markOpened, projectId, subProjectId])

  return (
    <SubProjectComputationState>
      <WebEditorContent subProjectId={subProjectId} />
    </SubProjectComputationState>
  )
}
