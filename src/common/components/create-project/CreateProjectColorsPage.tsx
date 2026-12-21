import { useMemo } from 'react'
import { PiPalette } from 'react-icons/pi'

import { useTranslation } from '../../hooks/useTranslation'
import { Loadable } from '../../loadable'
import type { EditableSchema } from '../../schemas/editable'
import type { IssueSchema } from '../../schemas/issues'
import type { LoadableSchema } from '../../schemas/loadable'
import type { ProjectSchema } from '../../schemas/project'
import { SectionGroup } from '../common/SectionGroup'
import { ColorSettingsSections } from '../project-settings-editors/ColorSettingsSections'
import { useWizard } from '../wizard/useWizard'
import { useWizardPage } from '../wizard/useWizardPage'
import type { CreateProjectWizardData } from './types'

export const CreateProjectColorsPage = () => {
  const { t } = useTranslation()
  const { data, setData } = useWizard<CreateProjectWizardData>()

  const status = useMemo<LoadableSchema<true, IssueSchema>>(() => {
    const issues = Object.values(data.issues.colorSettings ?? {}).filter((issue) => issue?.severity === 'error')
    return issues.length > 0 ? Loadable.failed(issues[0]) : Loadable.loaded(true)
  }, [data.issues.colorSettings])

  const { isActive } = useWizardPage({
    id: 'colors',
    title: t.dialogs.createProject.steps.colors,
    icon: PiPalette,
    status,
  })

  if (!isActive) {
    return null
  }

  return (
    <SectionGroup.Root>
      <ColorSettingsSections
        editable={data.editableValue}
        issues={data.issues}
        onChange={(editableValue: EditableSchema<ProjectSchema>): void => setData({ ...data, editableValue })}
      />
    </SectionGroup.Root>
  )
}
