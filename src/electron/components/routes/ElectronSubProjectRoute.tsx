import { useEffect, type FC } from 'react'
import { useParams } from 'react-router'

import { useOptionalProject } from '../../../common/hooks/useOptionalProject'
import { useOptionalSubProject } from '../../../common/hooks/useOptionalSubProject'
import { useRecentProjectOperations } from '../../../common/hooks/useRecentProjectOperations'
import { isDefined } from '../../../common/utils/isDefined'
import type { ElectronSubProjectRouteParamsSchema } from '../../schemas/electronRouteParams'
import { ElectronEditorContent } from '../ElectronEditorContent'

export const ElectronSubProjectRoute: FC = () => {
  const { filePath, subProjectId } = useParams<ElectronSubProjectRouteParamsSchema>()
  const { project } = useOptionalProject()
  const { subProject } = useOptionalSubProject()
  const { markOpened } = useRecentProjectOperations()
  const subProjectExists = isDefined(subProject)

  useEffect(() => {
    if (!subProjectExists || !isDefined(filePath) || !isDefined(project) || !isDefined(subProjectId)) {
      return
    }

    markOpened(filePath, project.$version, subProjectId)
  }, [filePath, markOpened, project, subProjectExists, subProjectId])

  return <ElectronEditorContent subProjectId={subProjectId} />
}
