import { useLayoutEffect, useMemo } from 'react'
import { PiInfo } from 'react-icons/pi'

import { SectionGroup } from '../../../common/components/common/SectionGroup'
import { useWizard } from '../../../common/components/wizard/useWizard'
import { useWizardPage } from '../../../common/components/wizard/useWizardPage'
import { useTranslation } from '../../../common/hooks/useTranslation'
import { Loadable } from '../../../common/loadable'
import type { EditableSchema } from '../../../common/schemas/editable'
import type { IssueSchema } from '../../../common/schemas/issues'
import type { LoadableSchema } from '../../../common/schemas/loadable'
import type { ProjectSchema } from '../../../common/schemas/project'
import { useCreateProjectFilePath } from '../../hooks/useCreateProjectFilePath'
import { ElectronProjectBasicSection } from '../project-settings-editors/ElectronProjectBasicSection'
import type { ElectronCreateProjectWizardData } from './types'

export const ElectronCreateProjectBasicsPage = () => {
  const { t } = useTranslation()
  const { data, setData } = useWizard<ElectronCreateProjectWizardData>()
  const { editableValue, issues } = data
  const { editedFilePath, filePath, isManuallyModified, onFilePathChange, onFilePathReset, onFilePickerButtonPressed } =
    useCreateProjectFilePath(editableValue.name)

  useLayoutEffect(() => {
    if (data.filePath !== filePath) {
      setData({ ...data, filePath })
    }
  }, [data, filePath, setData])

  const status = useMemo<LoadableSchema<true, IssueSchema>>(() => {
    if (issues.name?.severity === 'error') {
      return Loadable.failed(issues.name)
    }

    return Loadable.map(filePath, (): true => true)
  }, [filePath, issues.name])

  const { isActive } = useWizardPage({
    id: 'basics',
    title: t.dialogs.createProject.steps.basics.title,
    description: t.dialogs.createProject.steps.basics.description,
    icon: PiInfo,
    status,
  })

  if (!isActive) {
    return null
  }

  return (
    <SectionGroup.Root pt="1">
      <ElectronProjectBasicSection
        editable={editableValue}
        issues={issues}
        onChange={(updatedEditableValue: EditableSchema<ProjectSchema>): void =>
          setData({ ...data, editableValue: updatedEditableValue })
        }
        editedFilePath={editedFilePath}
        filePath={filePath}
        isFilePathManuallyModified={isManuallyModified}
        onFilePathChange={onFilePathChange}
        onFilePathReset={onFilePathReset}
        onFilePickerButtonPressed={onFilePickerButtonPressed}
      />
    </SectionGroup.Root>
  )
}
