import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { ProjectFileDropResultSchema } from '../../common/components/common/FileDropzone'
import { toaster } from '../../common/components/Toaster'
import { useLoadProject } from '../../common/hooks/useLoadProject'
import { useTranslation } from '../../common/hooks/useTranslation'
import { ProjectSchema } from '../../common/schemas/project'
import { isDefined } from '../../common/utils/isDefined'
import { IdGenerator } from '../../common/utils/random/IdGenerator'
import { webAppRoutes } from '../webAppRoutes'
import { useProjects } from './useProjects'

export type UseWebFileDropHandlerOutput = {
  onDrop: (result: ProjectFileDropResultSchema) => void
}

export const useWebFileDropHandler = (): UseWebFileDropHandlerOutput => {
  const { t } = useTranslation()
  const { addProject, projects } = useProjects()
  const navigate = useNavigate()
  const { loadProject } = useLoadProject()

  const onDrop = useCallback(
    async (result: ProjectFileDropResultSchema): Promise<void> => {
      if (result.type === 'error') {
        toaster.create({
          closable: true,
          description:
            result.error === 'invalid-file-extension'
              ? t.project.toast.dropProjectFileInvalidExtension
              : t.project.toast.dropProjectFileMultipleFiles,
          type: 'error',
        })
        return
      }

      try {
        const input: unknown = JSON.parse(await result.value.text())
        const importedProject = await loadProject({
          input,
          forceSave: true,
          prepareProject: (project: ProjectSchema): ProjectSchema => ({
            ...project,
            id: new IdGenerator().get('project', new Set([project.id, ...projects.map((candidate) => candidate.id)])),
            name: `${project.name} (${result.value.name})`,
          }),
          saveProject: async (project: ProjectSchema): Promise<void> => {
            addProject(project)
          },
        })
        if (isDefined(importedProject)) {
          navigate(webAppRoutes.project(importedProject.id))
        }
      } catch {
        toaster.create({
          closable: true,
          description: t.project.toast.openFailed,
          type: 'error',
        })
      }
    },
    [addProject, loadProject, navigate, projects, t],
  )

  return { onDrop }
}
