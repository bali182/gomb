import { useAtom, useStore } from 'jotai'
import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { activeProjectAtom } from '../../common/state/activeProjectAtom'
import { accessors } from '../../common/utils/accessors'

import { toaster } from '../../common/components/Toaster'
import { GOMB_EXTENSION } from '../../common/constants/fileExtensions'
import { useAsyncGuard } from '../../common/hooks/useAsyncGuard'
import { useLoadProject } from '../../common/hooks/useLoadProject'
import { useRecentProjectOperations } from '../../common/hooks/useRecentProjectOperations'
import { useTranslation } from '../../common/hooks/useTranslation'
import { Loadable } from '../../common/loadable'
import type { EditorComputationControlSchema } from '../../common/schemas/editorComputation'
import type { LoadableSchema } from '../../common/schemas/loadable'
import type { ActiveProjectSchema, ProjectSchema } from '../../common/schemas/project'
import { getProjectIds } from '../../common/utils/idCollectorUtils'
import { isDefined } from '../../common/utils/isDefined'
import { IdGenerator } from '../../common/utils/random/IdGenerator'
import { electronApi } from '../electronApi'
import { electronAppRoutes } from '../electronAppRoutes'
import type { ElectronSubProjectRouteParamsSchema } from '../schemas/electronRouteParams'
import { electronComputationAtom } from '../state/electronComputationAtom'
import { saveProjectToFile } from '../utils/saveProjectToFile'

type PreparedProjectSave = {
  source: ActiveProjectSchema
  target: ActiveProjectSchema
  control: EditorComputationControlSchema | undefined
  requestId: number | undefined
}

type UseElectronProjectSchema = {
  activeProject: LoadableSchema<ActiveProjectSchema>
  loadProject: () => Promise<void>
  openProject: () => Promise<void>
  saveProject: () => Promise<boolean>
  saveProjectAs: () => Promise<void>
}

export const useElectronProject = (filePath?: string): UseElectronProjectSchema => {
  const [activeProject, setActiveProject] = useAtom(activeProjectAtom)
  const store = useStore()
  const { createGuard } = useAsyncGuard()
  const navigate = useNavigate()
  const { subProjectId } = useParams<ElectronSubProjectRouteParamsSchema>()
  const { t } = useTranslation()
  const { loadProject: loadProjectInput } = useLoadProject()
  const { updateProjectVersion } = useRecentProjectOperations()

  const showOpenFailedToast = useCallback((): void => {
    toaster.create({
      description: t.project.toast.openFailed,
      type: 'error',
      closable: true,
    })
  }, [t.project.toast.openFailed])

  const showSaveFailedToast = useCallback((): void => {
    toaster.create({
      description: t.project.toast.saveFailed,
      type: 'error',
      closable: true,
    })
  }, [t.project.toast.saveFailed])

  const showSaveSucceededToast = useCallback((): void => {
    toaster.create({
      description: t.project.toast.saveSucceeded,
      type: 'info',
      duration: 2000,
      closable: true,
    })
  }, [t.project.toast.saveSucceeded])

  const prepareSave = useCallback(async (): Promise<PreparedProjectSave | undefined> => {
    const source = Loadable.get(store.get(activeProjectAtom))
    if (!isDefined(source)) {
      return undefined
    }
    const control = store.get(electronComputationAtom)
    try {
      const result = isDefined(control) ? await control.waitUntilIdle() : undefined
      const current = Loadable.get(store.get(activeProjectAtom))
      if (
        !isDefined(current) ||
        current.filePath !== source.filePath ||
        current.project.id !== source.project.id ||
        store.get(electronComputationAtom) !== control
      ) {
        return undefined
      }
      return {
        source,
        target: { ...source, isDirty: false, project: isDefined(result) ? result.project : source.project },
        control,
        requestId: result?.requestId,
      }
    } catch {
      showSaveFailedToast()
      return undefined
    }
  }, [showSaveFailedToast, store])

  const writeProject = useCallback(
    async ({ source, target, control, requestId }: PreparedProjectSave): Promise<boolean> => {
      const response = await electronApi.write({
        contents: JSON.stringify(target.project, null, 2),
        filePath: target.filePath,
        type: 'write',
      })

      if (response.type === 'error') {
        showSaveFailedToast()
        return false
      }

      let adopted = false
      setActiveProject((current) =>
        Loadable.map(current, (loaded) => {
          if (
            loaded.filePath !== source.filePath ||
            loaded.project.id !== source.project.id ||
            store.get(electronComputationAtom) !== control ||
            (isDefined(control) && control.getRequestId() !== requestId) ||
            (!isDefined(control) && loaded.project !== source.project && loaded.project !== target.project)
          ) {
            return loaded
          }
          adopted = true
          return target
        }),
      )

      return adopted
    },
    [setActiveProject, showSaveFailedToast, store],
  )

  const loadProject = useCallback(async (): Promise<void> => {
    if (!isDefined(filePath)) {
      return
    }

    const runIfCurrent = createGuard()

    setActiveProject((currentActiveProject): LoadableSchema<ActiveProjectSchema> => {
      if (currentActiveProject.type === 'loaded' && currentActiveProject.data.filePath === filePath) {
        return Loadable.loadingWith(currentActiveProject.data)
      }
      return Loadable.loading()
    })

    const response = await electronApi.read({ filePath, type: 'read' })

    if (response.type === 'error') {
      return runIfCurrent<void>(() => {
        setActiveProject(Loadable.failed(response))
      })
    }

    const contents = runIfCurrent<string>(() => response.contents)
    if (!isDefined(contents)) {
      return
    }

    let project: ProjectSchema | undefined

    try {
      const input: unknown = JSON.parse(contents)
      project = await loadProjectInput({
        input,
        saveProject: (project: ProjectSchema): Promise<void> => saveProjectToFile(filePath, project),
      })
    } catch {
      return runIfCurrent<void>(() => {
        setActiveProject(Loadable.failed())
      })
    }

    if (!isDefined(project)) {
      return runIfCurrent<void>(() => {
        setActiveProject(Loadable.uninitialized())
        navigate(electronAppRoutes.projects, { replace: true })
      })
    }

    return runIfCurrent<void>(() => {
      updateProjectVersion(filePath, project.$version)
      setActiveProject(Loadable.loaded({ filePath, isDirty: false, project }))
    })
  }, [createGuard, filePath, loadProjectInput, navigate, setActiveProject, updateProjectVersion])

  const navigateToProject = useCallback(
    (filePath: string, project: ProjectSchema, preferredSubProjectId?: string): void => {
      const selectedSubProject = isDefined(preferredSubProjectId)
        ? accessors.project(project).optional.subProject(preferredSubProjectId)
        : undefined
      const fallbackSubProject = project.subProjects[0]
      const targetSubProject = isDefined(selectedSubProject) ? selectedSubProject : fallbackSubProject

      if (!isDefined(targetSubProject)) {
        navigate(electronAppRoutes.project(filePath))
        return
      }

      navigate(electronAppRoutes.subProject(filePath, targetSubProject.id))
    },
    [navigate],
  )

  const openProject = useCallback(async (): Promise<void> => {
    const response = await electronApi.dialog({
      buttonLabel: t.nativeDialogs.openProjectPath.positiveAction,
      fileFilter: {
        extension: GOMB_EXTENSION,
        name: t.nativeDialogs.openProjectPath.extensionName,
      },
      target: 'file',
      title: t.nativeDialogs.openProjectPath.title,
      type: 'read',
    })

    if (response.type === 'error') {
      showOpenFailedToast()
      return
    }

    if (response.type === 'cancelled') {
      return
    }

    navigate(electronAppRoutes.project(response.filePath))
  }, [
    navigate,
    showOpenFailedToast,
    t.nativeDialogs.openProjectPath.extensionName,
    t.nativeDialogs.openProjectPath.positiveAction,
    t.nativeDialogs.openProjectPath.title,
  ])

  const saveProject = useCallback(async (): Promise<boolean> => {
    const prepared = await prepareSave()
    if (!isDefined(prepared)) {
      return false
    }

    const hasSaved = await writeProject(prepared)

    if (hasSaved) {
      showSaveSucceededToast()
    }
    return hasSaved
  }, [prepareSave, showSaveSucceededToast, writeProject])

  const saveProjectAs = useCallback(async (): Promise<void> => {
    const loadedProject = Loadable.get(store.get(activeProjectAtom))

    if (!isDefined(loadedProject)) {
      return
    }

    const response = await electronApi.dialog({
      buttonLabel: t.nativeDialogs.saveProjectAsPath.positiveAction,
      fileFilter: {
        extension: GOMB_EXTENSION,
        name: t.nativeDialogs.saveProjectAsPath.extensionName,
      },
      title: t.nativeDialogs.saveProjectAsPath.title,
      type: 'write',
    })

    if (response.type === 'error') {
      showSaveFailedToast()
      return
    }

    if (response.type === 'cancelled') {
      return
    }

    const prepared = await prepareSave()
    if (
      !isDefined(prepared) ||
      prepared.source.project.id !== loadedProject.project.id ||
      prepared.source.filePath !== loadedProject.filePath
    ) {
      return
    }
    const target: ActiveProjectSchema = {
      filePath: response.filePath,
      isDirty: false,
      project: {
        ...prepared.target.project,
        id: new IdGenerator().get('project', getProjectIds(prepared.target.project)),
      },
    }

    const hasSaved = await writeProject({ ...prepared, target })

    if (!hasSaved) {
      return
    }

    navigateToProject(target.filePath, target.project, subProjectId)
  }, [
    navigateToProject,
    prepareSave,
    showSaveFailedToast,
    subProjectId,
    store,
    t.nativeDialogs.saveProjectAsPath.extensionName,
    t.nativeDialogs.saveProjectAsPath.positiveAction,
    t.nativeDialogs.saveProjectAsPath.title,
    writeProject,
  ])

  return { activeProject, loadProject, openProject, saveProject, saveProjectAs }
}
