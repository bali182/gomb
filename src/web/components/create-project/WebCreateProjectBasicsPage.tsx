import { useCallback, useMemo } from 'react'
import { PiInfo } from 'react-icons/pi'

import { SectionGroup } from '../../../common/components/common/SectionGroup'
import type { CreateProjectWizardData } from '../../../common/components/create-project/types'
import { useWizard } from '../../../common/components/wizard/useWizard'
import { useWizardPage } from '../../../common/components/wizard/useWizardPage'
import { useTranslation } from '../../../common/hooks/useTranslation'
import { Loadable } from '../../../common/loadable'
import type { EditableSchema } from '../../../common/schemas/editable'
import type { IssueSchema } from '../../../common/schemas/issues'
import type { LoadableSchema } from '../../../common/schemas/loadable'
import type { ProjectSchema } from '../../../common/schemas/project'
import { WebProjectBasicSection } from '../project-settings-editors/WebProjectBasicSection'

export const WebCreateProjectBasicsPage = () => {
  const { t } = useTranslation()
  const { data, setData } = useWizard<CreateProjectWizardData>()
  const nameIssue = data.issues.name

  const status = useMemo<LoadableSchema<true, IssueSchema>>(
    () => (nameIssue?.severity === 'error' ? Loadable.failed(nameIssue) : Loadable.loaded(true)),
    [nameIssue],
  )

  const { isActive } = useWizardPage({
    id: 'basics',
    title: t.dialogs.createProject.steps.basics.title,
    description: t.dialogs.createProject.steps.basics.description,
    icon: PiInfo,
    status,
  })

  const handleChange = useCallback(
    (editableValue: EditableSchema<ProjectSchema>): void => setData({ ...data, editableValue }),
    [data, setData],
  )

  if (!isActive) {
    return null
  }

  return (
    <SectionGroup.Root pt="2">
      <WebProjectBasicSection editable={data.editableValue} issues={data.issues} onChange={handleChange} />
    </SectionGroup.Root>
  )
}
