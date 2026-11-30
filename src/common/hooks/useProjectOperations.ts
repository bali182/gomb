import { useCallback, useMemo } from 'react'
import type { ReadonlyModelObjectFactorySchema } from '../schemas/factory'
import type { IdGeneratorSchema, NameGeneratorSchema } from '../schemas/idGenerator'
import { NameGenerator } from '../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../utils/factory/ReadonlyModelObjectFactory'

import { useEditorContext } from '../contexts/EditorContext'
import { addAssembly as addAssemblyPure } from '../operations/project/addAssembly'
import { cloneAssembly as cloneAssemblyPure } from '../operations/project/cloneAssembly'
import { deleteSubProject as deleteSubProjectPure } from '../operations/project/deleteSubProject'
import type { ProjectSchema } from '../schemas/project'
import type { ColorSettingsSchema } from '../schemas/settings'
import type { StitchLineCommonConfigSchema } from '../schemas/stitching'
import type { AssemblySchema } from '../schemas/subProject'
import { isDefined } from '../utils/isDefined'
import { IdGenerator } from '../utils/random/IdGenerator'
import { useTranslation } from './useTranslation'

export type UseProjectOperationsOutput = {
  cloneAssembly: (sourceAssembly: AssemblySchema) => void
  createAssembly: () => AssemblySchema
  deleteSubProject: (subProjectId: string) => void
  updateColorSettings: (update: Partial<ColorSettingsSchema>) => void
  updateProject: (project: ProjectSchema) => void
  updateStitchingSettings: (update: Partial<StitchLineCommonConfigSchema>) => void
}

export const useProjectOperations = (): UseProjectOperationsOutput => {
  const { project, setProject } = useEditorContext()
  const { t } = useTranslation()
  const idGenerator = useMemo<IdGeneratorSchema>(() => new IdGenerator(), [])
  const nameGenerator = useMemo<NameGeneratorSchema>(() => new NameGenerator(t.defaultNames), [t.defaultNames])
  const modelFactory = useMemo<ReadonlyModelObjectFactorySchema>(
    () => new ReadonlyModelObjectFactory(idGenerator, nameGenerator),
    [idGenerator, nameGenerator],
  )

  const updateProject = useCallback(
    (updatedProject: ProjectSchema): void => {
      setProject(updatedProject)
    },
    [setProject],
  )

  const updateStitchingSettings = useCallback(
    (update: Partial<StitchLineCommonConfigSchema>): void => {
      const currentProject = ensureProject(project)

      setProject({
        ...currentProject,
        stitchingSettings: { ...currentProject.stitchingSettings, ...update },
      })
    },
    [project, setProject],
  )

  const updateColorSettings = useCallback(
    (update: Partial<ColorSettingsSchema>): void => {
      const currentProject = ensureProject(project)

      setProject({
        ...currentProject,
        colorSettings: { ...currentProject.colorSettings, ...update },
      })
    },
    [project, setProject],
  )

  const createAssembly = useCallback((): AssemblySchema => {
    const currentProject = ensureProject(project)
    const result = addAssemblyPure(currentProject, {
      modelFactory,
      faceNames: t.project.editors.enums.components.rootPanelFaceName,
    })

    setProject(result.project)

    return result.assembly
  }, [modelFactory, project, setProject, t.project.editors.enums.components.rootPanelFaceName])

  const cloneAssembly = useCallback(
    (sourceAssembly: AssemblySchema): void => {
      const currentProject = ensureProject(project)

      setProject(
        cloneAssemblyPure(currentProject, {
          assembly: sourceAssembly,
          nameGenerator,
        }),
      )
    },
    [nameGenerator, project, setProject],
  )

  const deleteSubProject = useCallback(
    (subProjectId: string): void => {
      const currentProject = ensureProject(project)

      setProject(deleteSubProjectPure(currentProject, { subProjectId }))
    },
    [project, setProject],
  )

  return useMemo<UseProjectOperationsOutput>(
    () => ({
      cloneAssembly,
      createAssembly,
      deleteSubProject,
      updateColorSettings,
      updateProject,
      updateStitchingSettings,
    }),
    [cloneAssembly, createAssembly, deleteSubProject, updateColorSettings, updateProject, updateStitchingSettings],
  )
}

const ensureProject = (project: ProjectSchema | undefined): ProjectSchema => {
  if (!isDefined(project)) {
    throw new Error('A valid project is required')
  }

  return project
}
