import { useMemo } from 'react'
import { PiPalette } from 'react-icons/pi'

import { useTranslation } from '../../hooks/useTranslation'
import { Loadable } from '../../loadable'
import type { EditableSchema } from '../../schemas/editable'
import type { IssueSchema } from '../../schemas/issues'
import type { LoadableSchema } from '../../schemas/loadable'
import type { ProjectSchema } from '../../schemas/project'
import { ProjectVisualsEditor } from '../project-settings-editors/ProjectVisualsEditor'
import { useWizard } from '../wizard/useWizard'
import { useWizardPage } from '../wizard/useWizardPage'
import type { CreateProjectWizardData } from './types'

export const CreateProjectVisualsPage = () => {
  const { t } = useTranslation()
  const { data, setData } = useWizard<CreateProjectWizardData>()

  const status = useMemo<LoadableSchema<true, IssueSchema>>(() => {
    const errors = [
      data.issues.colorSettings?.pocketItemColor,
      data.issues.colorSettings?.leatherColor,
      data.issues.colorSettings?.strokeColor,
      data.issues.colorSettings?.stitchLineColor,
      data.issues.colorSettings?.stitchHoleColor,
      data.issues.colorSettings?.threadColor,
      data.issues.stitchingSettings?.stitchLineThickness,
      data.issues.stitchingSettings?.stitchHoleThickness,
    ].filter((issue) => issue?.severity === 'error')

    return errors.length > 0 ? Loadable.failed(errors[0]) : Loadable.loaded(true)
  }, [data.issues.colorSettings, data.issues.stitchingSettings])

  const { isActive } = useWizardPage({
    id: 'visuals',
    title: t.dialogs.createProject.steps.visuals,
    description: t.dialogs.createProject.illustration,
    icon: PiPalette,
    status,
  })

  if (!isActive) {
    return null
  }

  return (
    <ProjectVisualsEditor
      project={data.project}
      editable={data.editableValue}
      issues={data.issues}
      onChange={(editableValue: EditableSchema<ProjectSchema>): void => setData({ ...data, editableValue })}
    />
  )
}
