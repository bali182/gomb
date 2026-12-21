import { useMemo } from 'react'
import { PiNeedle } from 'react-icons/pi'

import { useTranslation } from '../../hooks/useTranslation'
import { Loadable } from '../../loadable'
import type { EditableSchema } from '../../schemas/editable'
import type { IssueSchema } from '../../schemas/issues'
import type { LoadableSchema } from '../../schemas/loadable'
import type { ProjectSchema } from '../../schemas/project'
import { ProjectStitchingSection } from '../project-settings-editors/ProjectStitchingSection'
import { useWizard } from '../wizard/useWizard'
import { useWizardPage } from '../wizard/useWizardPage'
import type { CreateProjectWizardData } from './types'

export const CreateProjectStitchingPage = () => {
  const { t } = useTranslation()
  const { data, setData } = useWizard<CreateProjectWizardData>()
  const stitchingIssues = data.issues.stitchingSettings

  const status = useMemo<LoadableSchema<true, IssueSchema>>(() => {
    const issues = Object.values(stitchingIssues ?? {}).filter((issue) => issue?.severity === 'error')
    return issues.length > 0 ? Loadable.failed(issues[0]) : Loadable.loaded(true)
  }, [stitchingIssues])

  const { isActive } = useWizardPage({
    id: 'stitching',
    title: t.dialogs.createProject.steps.stitching,
    icon: PiNeedle,
    status,
  })

  if (!isActive) {
    return null
  }

  return (
    <ProjectStitchingSection
      editable={data.editableValue}
      issues={data.issues}
      onChange={(editableValue: EditableSchema<ProjectSchema>): void => setData({ ...data, editableValue })}
    />
  )
}
