import { Box, Field, Grid, HStack, Stack, Text } from '@chakra-ui/react'
import type { PropsWithChildren } from 'react'

import {
  leatherColors,
  pocketItemColors,
  stitchHoleColors,
  stitchLineColors,
  strokeColors,
  threadColors,
  type ColorKey,
} from '../../data/colors'
import { useColors } from '../../hooks/useColors'
import { useTranslation } from '../../hooks/useTranslation'
import type { EditableSchema } from '../../schemas/editable'
import type { IssueSchema, IssuesSchema } from '../../schemas/issues'
import type { ProjectSchema } from '../../schemas/project'
import type { ColorSettingsSchema } from '../../schemas/settings'
import type { StitchLineCommonConfigSchema } from '../../schemas/stitching'
import type { EditorFieldTranslationSchema } from '../../schemas/translation'
import { isDefined } from '../../utils/isDefined'
import { ArrowBox } from '../common/ArrowBox'
import { ColorInput } from '../common/ColorInput'
import { NumberInput } from '../common/NumberInput'
import { TooltipIcon } from '../common/TooltipIcon'
import { ProjectVisualsPreview, projectVisualsViewBox } from './ProjectVisualsPreview'

type ProjectVisualsEditorProps = {
  project: ProjectSchema
  editable: EditableSchema<ProjectSchema>
  issues: IssuesSchema<ProjectSchema>
  onChange: (editable: EditableSchema<ProjectSchema>) => void
}

const STITCH_LINE_ANCHOR_Y = 64.26

export const ProjectVisualsEditor = ({ project, editable, issues, onChange }: ProjectVisualsEditorProps) => {
  const { t } = useTranslation()

  const changeColor = (field: keyof ColorSettingsSchema, value: string): void => {
    onChange({ ...editable, colorSettings: { ...editable.colorSettings, [field]: value } })
  }

  const changeThickness = (field: keyof StitchLineCommonConfigSchema, value: string): void => {
    onChange({ ...editable, stitchingSettings: { ...editable.stitchingSettings, [field]: value } })
  }

  return (
    <Grid
      containerType="inline-size"
      gridTemplateColumns="repeat(3, minmax(0, 1fr))"
      // Defines the overall size of the graphics
      maxW="xl"
      mx="auto"
      // Can shrink the graphics
      px="5"
      rowGap="1.5"
      w="full"
    >
      <VisualsColorCard
        column={1}
        y={12}
        above
        translation={t.project.editors.sections.project.visuals.pocketItemColor}
        palette={pocketItemColors}
        value={editable.colorSettings.pocketItemColor}
        issue={issues.colorSettings?.pocketItemColor}
        onChange={(value: string): void => changeColor('pocketItemColor', value)}
      />
      <VisualsColorCard
        column={2}
        y={3.5}
        above
        translation={t.project.editors.sections.project.visuals.leatherColor}
        palette={leatherColors}
        value={editable.colorSettings.leatherColor}
        issue={issues.colorSettings?.leatherColor}
        onChange={(value: string): void => changeColor('leatherColor', value)}
      />
      <VisualsColorCard
        column={3}
        y={0}
        above
        translation={t.project.editors.sections.project.visuals.strokeColor}
        palette={strokeColors}
        value={editable.colorSettings.strokeColor}
        issue={issues.colorSettings?.strokeColor}
        onChange={(value: string): void => changeColor('strokeColor', value)}
      />
      <Box gridColumn="1 / -1" gridRow={2} minW="0">
        <ProjectVisualsPreview colorSettings={project.colorSettings} stitchingSettings={project.stitchingSettings} />
      </Box>
      <VisualsColorCard
        column={1}
        y={STITCH_LINE_ANCHOR_Y}
        translation={t.project.editors.sections.project.visuals.stitchLineColor}
        palette={stitchLineColors}
        value={editable.colorSettings.stitchLineColor}
        issue={issues.colorSettings?.stitchLineColor}
        thicknessIssue={issues.stitchingSettings?.stitchLineThickness}
        onChange={(value: string): void => changeColor('stitchLineColor', value)}
      >
        <VisualsThicknessField
          translation={t.project.editors.sections.project.visuals.stitchLineThickness}
          value={editable.stitchingSettings.stitchLineThickness}
          issue={issues.stitchingSettings?.stitchLineThickness}
          onChange={(value: string): void => changeThickness('stitchLineThickness', value)}
        />
      </VisualsColorCard>
      <VisualsColorCard
        column={2}
        y={STITCH_LINE_ANCHOR_Y}
        translation={t.project.editors.sections.project.visuals.stitchHoleColor}
        palette={stitchHoleColors}
        value={editable.colorSettings.stitchHoleColor}
        issue={issues.colorSettings?.stitchHoleColor}
        thicknessIssue={issues.stitchingSettings?.stitchHoleThickness}
        onChange={(value: string): void => changeColor('stitchHoleColor', value)}
      >
        <VisualsThicknessField
          translation={t.project.editors.sections.project.visuals.stitchHoleThickness}
          value={editable.stitchingSettings.stitchHoleThickness}
          issue={issues.stitchingSettings?.stitchHoleThickness}
          onChange={(value: string): void => changeThickness('stitchHoleThickness', value)}
        />
      </VisualsColorCard>
      <VisualsColorCard
        column={3}
        y={64.7555}
        translation={t.project.editors.sections.project.visuals.threadColor}
        palette={threadColors}
        value={editable.colorSettings.threadColor}
        issue={issues.colorSettings?.threadColor}
        onChange={(value: string): void => changeColor('threadColor', value)}
      />
    </Grid>
  )
}

type VisualsColorCardProps = {
  column: number
  y: number
  above?: boolean
  translation: EditorFieldTranslationSchema
  palette: Partial<Record<ColorKey, string>>
  value: string
  issue: IssueSchema | undefined
  thicknessIssue?: IssueSchema
  onChange: (value: string) => void
}

const VisualsColorCard = ({
  column,
  y,
  above = false,
  translation,
  palette,
  value,
  issue,
  thicknessIssue,
  onChange,
  children,
}: PropsWithChildren<VisualsColorCardProps>) => {
  const colors = useColors(palette)
  const previewEdge = above ? projectVisualsViewBox.y : projectVisualsViewBox.y + projectVisualsViewBox.height
  const verticalOffset = ((y - previewEdge) / projectVisualsViewBox.width) * 100
  const messages = [thicknessIssue?.message, issue?.message].filter(isDefined)
  const tooltip = messages.length > 0 ? messages.join('\n') : translation.tooltip
  const severity =
    issue?.severity === 'error' || thicknessIssue?.severity === 'error'
      ? 'error'
      : (issue?.severity ?? thicknessIssue?.severity ?? 'info')

  return (
    <Box
      alignSelf={above ? 'end' : 'start'}
      gridColumn={column}
      gridRow={above ? 1 : 3}
      minW="0"
      px="1"
      transform={`translateY(${verticalOffset}cqw)`}
      zIndex="1"
    >
      <ArrowBox
        arrowPosition={above ? 'bottom' : 'top'}
        borderWidth="1px"
        boxShadow="sm"
        maxW="32"
        minW="0"
        mx="auto"
        w="full"
        p="1.5"
      >
        <Stack gap="1.5" minW="0">
          <HStack gap="1" minW="0">
            <Text textStyle="xs" truncate>
              {translation.label}
            </Text>
            {isDefined(tooltip) && <TooltipIcon content={tooltip} severity={severity} />}
          </HStack>
          {children}
          <Field.Root minW="0" invalid={issue?.severity === 'error'} css={{ '& input': { minW: 0 } }}>
            <Field.Label srOnly>{translation.label}</Field.Label>
            <ColorInput colors={colors} value={value} issue={issue} onChange={onChange} />
          </Field.Root>
        </Stack>
      </ArrowBox>
    </Box>
  )
}

type VisualsThicknessFieldProps = {
  translation: EditorFieldTranslationSchema
  value: string
  issue: IssueSchema | undefined
  onChange: (value: string) => void
}

const VisualsThicknessField = ({ translation, value, issue, onChange }: VisualsThicknessFieldProps) => (
  <Field.Root minW="0" invalid={issue?.severity === 'error'} css={{ '& input': { minW: 0 } }}>
    <Field.Label srOnly>{translation.label}</Field.Label>
    <NumberInput unit="mm" value={value} issue={issue} onChange={onChange} />
  </Field.Root>
)
