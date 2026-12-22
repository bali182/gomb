import { Box, Flex, Text } from '@chakra-ui/react'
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

  const status = useMemo<LoadableSchema<true, IssueSchema>>(() => {
    const errors = [
      data.issues.stitchingSettings?.stitchMargin,
      data.issues.stitchingSettings?.stitchHoleDistance,
      data.issues.stitchingSettings?.stitchHoleLength,
    ].filter((issue) => issue?.severity === 'error')
    return errors.length > 0 ? Loadable.failed(errors[0]) : Loadable.loaded(true)
  }, [data.issues.stitchingSettings])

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
    <Flex direction="column" gap="2" minH="full">
      <Text color="fg.muted" textStyle="xs">
        {t.dialogs.createProject.stitching.illustration}
      </Text>
      <Box flexShrink="0" my="auto">
        <ProjectStitchingSection
          project={data.project}
          editable={data.editableValue}
          issues={data.issues}
          onChange={(editableValue: EditableSchema<ProjectSchema>): void => setData({ ...data, editableValue })}
        />
      </Box>
    </Flex>
  )
}
