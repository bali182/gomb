import { Box, Field, Grid, Stack } from '@chakra-ui/react'
import type { PropsWithChildren } from 'react'

import { useTranslation } from '../../hooks/useTranslation'
import type { EditableSchema } from '../../schemas/editable'
import type { IssueSchema, IssuesSchema } from '../../schemas/issues'
import type { ProjectSchema } from '../../schemas/project'
import type { StitchLineCommonConfigSchema } from '../../schemas/stitching'
import type { EditorFieldTranslationSchema } from '../../schemas/translation'
import { EditorNumberInput } from '../common/EditorNumberInput'
import { StitchHoleDistanceEditor } from '../stitch-line-editors/StitchHoleDistanceEditor'
import { ProjectSettingCard } from './ProjectSettingCard'
import { getProjectStitchingPreviewGeometry, ProjectStitchingPreview } from './ProjectStitchingPreview'

type ProjectStitchingSectionProps = {
  project: ProjectSchema
  editable: EditableSchema<ProjectSchema>
  issues: IssuesSchema<ProjectSchema>
  onChange: (updated: EditableSchema<ProjectSchema>) => void
}

export const ProjectStitchingSection = ({ project, editable, issues, onChange }: ProjectStitchingSectionProps) => {
  const { t } = useTranslation()
  const geometry = getProjectStitchingPreviewGeometry(project.stitchingSettings)

  const changeStitchingSetting = (field: keyof StitchLineCommonConfigSchema, value: string): void => {
    onChange({ ...editable, stitchingSettings: { ...editable.stitchingSettings, [field]: value } })
  }

  return (
    <Stack containerType="inline-size" gap="2" maxW="2xl" mx="auto" px="5" w="full">
      <Grid templateColumns="minmax(0, 1fr)">
        <StitchingSettingCard
          x={geometry.stitchMarginX}
          above
          translation={t.project.editors.sections.project.stitching.stitchMargin}
          issue={issues.stitchingSettings?.stitchMargin}
        >
          <EditorNumberInput
            modelId={project.id}
            field="stitchingSettings.stitchMargin"
            value={editable.stitchingSettings.stitchMargin}
            issue={issues.stitchingSettings?.stitchMargin}
            onChange={(value: string): void => changeStitchingSetting('stitchMargin', value)}
            unit="mm"
          />
        </StitchingSettingCard>
      </Grid>
      <Grid templateColumns="minmax(0, 1fr)">
        <ProjectStitchingPreview
          geometry={geometry}
          colorSettings={project.colorSettings}
          stitchingSettings={project.stitchingSettings}
        />
        <StitchingSettingCard
          x={geometry.stitchHoleDistanceX}
          y={geometry.stitchHoleDistanceY}
          translation={t.project.editors.sections.project.stitching.stitchHoleDistance}
          issue={issues.stitchingSettings?.stitchHoleDistance}
        >
          <StitchHoleDistanceEditor
            modelId={project.id}
            field="stitchingSettings.stitchHoleDistance"
            value={editable.stitchingSettings.stitchHoleDistance}
            issue={issues.stitchingSettings?.stitchHoleDistance}
            onChange={(value: string): void => changeStitchingSetting('stitchHoleDistance', value)}
            isResetEnabled={false}
          />
        </StitchingSettingCard>
        <StitchingSettingCard
          x={geometry.stitchHoleLengthX}
          y={geometry.stitchHoleLengthY}
          translation={t.project.editors.sections.project.stitching.stitchHoleLength}
          issue={issues.stitchingSettings?.stitchHoleLength}
        >
          <EditorNumberInput
            modelId={project.id}
            field="stitchingSettings.stitchHoleLength"
            value={editable.stitchingSettings.stitchHoleLength}
            issue={issues.stitchingSettings?.stitchHoleLength}
            onChange={(value: string): void => changeStitchingSetting('stitchHoleLength', value)}
            unit="mm"
          />
        </StitchingSettingCard>
      </Grid>
    </Stack>
  )
}

type StitchingSettingCardProps = {
  x: number
  y?: number
  above?: boolean
  translation: EditorFieldTranslationSchema
  issue: IssueSchema | undefined
}

const StitchingSettingCard = ({
  x,
  y = 0,
  above = false,
  translation,
  issue,
  children,
}: PropsWithChildren<StitchingSettingCardProps>) => {
  const tooltip = issue?.message ?? translation.tooltip

  return (
    <Box
      alignSelf="start"
      gridArea="1 / 1"
      left={`${x}%`}
      minW="0"
      position="relative"
      pt={`${y}cqw`}
      transform="translateX(-50%)"
      w="22%"
    >
      <Field.Root invalid={issue?.severity === 'error'} minW="0" css={{ '& input': { minW: 0 } }}>
        <ProjectSettingCard.Card
          arrowPosition={above ? 'bottom' : 'top'}
          heading={
            <Field.Label display="block" textStyle="xs" truncate>
              {translation.label}
            </Field.Label>
          }
          mt={above ? undefined : '2'}
          severity={issue?.severity ?? 'info'}
          tooltip={tooltip}
          w="full"
        >
          {children}
        </ProjectSettingCard.Card>
      </Field.Root>
    </Box>
  )
}
