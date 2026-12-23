import { Field, Text } from '@chakra-ui/react'
import { useCallback } from 'react'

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
import type { IssueSchema } from '../../schemas/issues'
import type { EditorFieldTranslationSchema } from '../../schemas/translation'
import { ColorInput } from '../common/ColorInput'
import { ProjectSettingCard } from './ProjectSettingCard'
import { ProjectVisualsPreview, type ProjectVisualsEditorProps } from './ProjectVisualsPreview'

export const ProjectColorsEditor = ({ project, editable, issues, onChange }: ProjectVisualsEditorProps) => {
  const { t } = useTranslation()

  const handlePocketItemColorChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, colorSettings: { ...editable.colorSettings, pocketItemColor: value } })
    },
    [editable, onChange],
  )

  const handleLeatherColorChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, colorSettings: { ...editable.colorSettings, leatherColor: value } })
    },
    [editable, onChange],
  )

  const handleStrokeColorChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, colorSettings: { ...editable.colorSettings, strokeColor: value } })
    },
    [editable, onChange],
  )

  const handleStitchLineColorChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, colorSettings: { ...editable.colorSettings, stitchLineColor: value } })
    },
    [editable, onChange],
  )

  const handleStitchHoleColorChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, colorSettings: { ...editable.colorSettings, stitchHoleColor: value } })
    },
    [editable, onChange],
  )

  const handleThreadColorChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, colorSettings: { ...editable.colorSettings, threadColor: value } })
    },
    [editable, onChange],
  )

  return (
    <ProjectVisualsPreview
      colorSettings={project.colorSettings}
      stitchingSettings={project.stitchingSettings}
      pocketItem={
        <ColorField
          translation={t.project.editors.sections.project.colors.pocketItemColor}
          palette={pocketItemColors}
          value={editable.colorSettings.pocketItemColor}
          issue={issues.colorSettings?.pocketItemColor}
          onChange={handlePocketItemColorChange}
        />
      }
      leather={
        <ColorField
          translation={t.project.editors.sections.project.colors.leatherColor}
          palette={leatherColors}
          value={editable.colorSettings.leatherColor}
          issue={issues.colorSettings?.leatherColor}
          onChange={handleLeatherColorChange}
        />
      }
      outline={
        <ColorField
          translation={t.project.editors.sections.project.colors.strokeColor}
          palette={strokeColors}
          value={editable.colorSettings.strokeColor}
          issue={issues.colorSettings?.strokeColor}
          onChange={handleStrokeColorChange}
        />
      }
      stitchLine={
        <ColorField
          translation={t.project.editors.sections.project.colors.stitchLineColor}
          palette={stitchLineColors}
          value={editable.colorSettings.stitchLineColor}
          issue={issues.colorSettings?.stitchLineColor}
          onChange={handleStitchLineColorChange}
        />
      }
      stitchHole={
        <ColorField
          translation={t.project.editors.sections.project.colors.stitchHoleColor}
          palette={stitchHoleColors}
          value={editable.colorSettings.stitchHoleColor}
          issue={issues.colorSettings?.stitchHoleColor}
          onChange={handleStitchHoleColorChange}
        />
      }
      thread={
        <ColorField
          translation={t.project.editors.sections.project.colors.threadColor}
          palette={threadColors}
          value={editable.colorSettings.threadColor}
          issue={issues.colorSettings?.threadColor}
          onChange={handleThreadColorChange}
        />
      }
    />
  )
}

type ColorFieldProps = {
  translation: EditorFieldTranslationSchema
  palette: Partial<Record<ColorKey, string>>
  value: string
  issue: IssueSchema | undefined
  onChange: (value: string) => void
}

const ColorField = ({ translation, palette, value, issue, onChange }: ColorFieldProps) => {
  const colors = useColors(palette)

  return (
    <ProjectSettingCard.Content
      heading={
        <Text textStyle="xs" truncate>
          {translation.label}
        </Text>
      }
      tooltip={issue?.message ?? translation.tooltip}
      severity={issue?.severity ?? 'info'}
    >
      <Field.Root minW="0" invalid={issue?.severity === 'error'} css={{ '& input': { minW: 0 } }}>
        <Field.Label srOnly>{translation.label}</Field.Label>
        <ColorInput colors={colors} value={value} issue={issue} onChange={onChange} />
      </Field.Root>
    </ProjectSettingCard.Content>
  )
}
