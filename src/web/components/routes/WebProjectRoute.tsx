import { Box, Spinner } from '@chakra-ui/react'
import { useAtom } from 'jotai'
import { useEffect, useEffectEvent, type FC } from 'react'
import { PiWarningCircle } from 'react-icons/pi'
import { useNavigate, useParams } from 'react-router'
import { CommonEmptyState } from '../../../common/components/common/CommonEmptyState'
import { useAsyncGuard } from '../../../common/hooks/useAsyncGuard'
import { useLoadProject } from '../../../common/hooks/useLoadProject'
import { useRecentProjectOperations } from '../../../common/hooks/useRecentProjectOperations'
import { useTranslation } from '../../../common/hooks/useTranslation'
import { Loadable } from '../../../common/loadable'
import type { ProjectSchema } from '../../../common/schemas/project'
import { activeProjectAtom } from '../../../common/state/activeProjectAtom'
import { isDefined } from '../../../common/utils/isDefined'
import { WebEditorContextProvider } from '../../context/WebEditorContextProvider'
import { useProjects } from '../../hooks/useProjects'
import type { WebProjectRouteParamsSchema } from '../../schemas/webRouteParams'
import { webAppRoutes } from '../../webAppRoutes'
import { WebEditor } from '../WebEditor'

export const WebProjectRoute: FC = () => <WebProjectLoader />

const WebProjectLoader: FC = () => {
  const { projectId } = useParams<WebProjectRouteParamsSchema>()
  const [activeProject, setActiveProject] = useAtom(activeProjectAtom)
  const { loadProject } = useLoadProject()
  const { createGuard } = useAsyncGuard()
  const { projects, updateProject } = useProjects()
  const { updateProjectVersion } = useRecentProjectOperations()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const openProject = useEffectEvent(async (): Promise<void> => {
    const runIfCurrent = createGuard()
    setActiveProject(Loadable.loading())
    const reference = projects.find((candidate) => candidate.id === projectId)
    if (!isDefined(reference)) {
      setActiveProject(Loadable.failed())
      return
    }
    try {
      const project = await loadProject({
        input: reference,
        saveProject: async (project: ProjectSchema): Promise<void> => {
          updateProject(project)
        },
      })
      if (!isDefined(project)) {
        return runIfCurrent<void>(() => {
          setActiveProject(Loadable.uninitialized())
          navigate(webAppRoutes.projects, { replace: true })
        })
      }

      return runIfCurrent<void>(() => {
        updateProjectVersion(project.id, project.$version)
        setActiveProject(Loadable.loaded({ project, filePath: '', isDirty: false }))
      })
    } catch (error) {
      return runIfCurrent<void>(() => {
        setActiveProject(Loadable.failed(error))
      })
    }
  })

  useEffect(() => {
    openProject()
  }, [projectId])

  if (activeProject.type === 'failed') {
    const translations = projects.some((project) => project.id === projectId)
      ? t.projects.errors.openFailed
      : t.projects.errors.notFound
    return (
      <CommonEmptyState description={translations.description} icon={<PiWarningCircle />} title={translations.title} />
    )
  }

  if (activeProject.type !== 'loaded' || activeProject.data.project.id !== projectId) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" height="100%">
        <Spinner />
      </Box>
    )
  }

  return (
    <WebEditorContextProvider>
      <WebEditor />
    </WebEditorContextProvider>
  )
}
