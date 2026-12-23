import { useMemo } from 'react'
import { PiLineSegmentFill } from 'react-icons/pi'

import { useTranslation } from '../../hooks/useTranslation'
import { Loadable } from '../../loadable'
import type { EditableSchema } from '../../schemas/editable'
import type { IssueSchema } from '../../schemas/issues'
import type { LoadableSchema } from '../../schemas/loadable'
import type { ProjectSchema } from '../../schemas/project'
import { ProjectStrokeEditor } from '../project-settings-editors/ProjectStrokeEditor'
import { useWizard } from '../wizard/useWizard'
import { useWizardPage } from '../wizard/useWizardPage'
import type { CreateProjectWizardData } from './types'

export const CreateProjectStrokePage = () => {
  const { t } = useTranslation()
  const { data, setData } = useWizard<CreateProjectWizardData>()

  const status = useMemo<LoadableSchema<true, IssueSchema>>(() => {
    const errors = [
      data.issues.stitchingSettings?.stitchLineThickness,
      data.issues.stitchingSettings?.stitchHoleThickness,
    ].filter((issue) => issue?.severity === 'error')

    return errors.length > 0 ? Loadable.failed(errors[0]) : Loadable.loaded(true)
  }, [data.issues.stitchingSettings])

  const { isActive } = useWizardPage({
    id: 'stroke',
    title: t.dialogs.createProject.steps.stroke.title,
    description: t.dialogs.createProject.steps.stroke.description,
    icon: PiLineSegmentFill,
    status,
  })

  if (!isActive) {
    return null
  }

  return (
    <ProjectStrokeEditor
      project={data.project}
      editable={data.editableValue}
      issues={data.issues}
      onChange={(editableValue: EditableSchema<ProjectSchema>): void => setData({ ...data, editableValue })}
    />
  )
}
