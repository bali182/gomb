import { Field, Text } from '@chakra-ui/react'
import { useCallback } from 'react'

import { STROKE_THICKNESS, THREAD_THICKNESS } from '../../constants/drawing'
import { useTranslation } from '../../hooks/useTranslation'
import type { IssueSchema } from '../../schemas/issues'
import type { EditorFieldTranslationSchema } from '../../schemas/translation'
import { noop } from '../../utils/noop'
import { NumberInput } from '../common/NumberInput'
import { ProjectSettingCard } from './ProjectSettingCard'
import { ProjectVisualsPreview, type ProjectVisualsEditorProps } from './ProjectVisualsPreview'

export const ProjectStrokeEditor = ({ project, editable, issues, onChange }: ProjectVisualsEditorProps) => {
  const { t } = useTranslation()

  const handleStitchLineThicknessChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, stitchingSettings: { ...editable.stitchingSettings, stitchLineThickness: value } })
    },
    [editable, onChange],
  )

  const handleStitchHoleThicknessChange = useCallback(
    (value: string): void => {
      onChange({ ...editable, stitchingSettings: { ...editable.stitchingSettings, stitchHoleThickness: value } })
    },
    [editable, onChange],
  )

  return (
    <ProjectVisualsPreview
      colorSettings={project.colorSettings}
      stitchingSettings={project.stitchingSettings}
      outline={
        <StrokeField
          translation={t.project.editors.sections.project.stroke.outlineThickness}
          value={String(STROKE_THICKNESS)}
          issue={undefined}
          onChange={noop}
          disabled
        />
      }
      stitchLine={
        <StrokeField
          translation={t.project.editors.sections.project.stroke.stitchLineThickness}
          value={editable.stitchingSettings.stitchLineThickness}
          issue={issues.stitchingSettings?.stitchLineThickness}
          onChange={handleStitchLineThicknessChange}
        />
      }
      stitchHole={
        <StrokeField
          translation={t.project.editors.sections.project.stroke.stitchHoleThickness}
          value={editable.stitchingSettings.stitchHoleThickness}
          issue={issues.stitchingSettings?.stitchHoleThickness}
          onChange={handleStitchHoleThicknessChange}
        />
      }
      thread={
        <StrokeField
          translation={t.project.editors.sections.project.stroke.threadThickness}
          value={String(THREAD_THICKNESS)}
          issue={undefined}
          onChange={noop}
          disabled
        />
      }
    />
  )
}

type StrokeFieldProps = {
  translation: EditorFieldTranslationSchema
  value: string
  issue: IssueSchema | undefined
  onChange: (value: string) => void
  disabled?: boolean
}

const StrokeField = ({ translation, value, issue, onChange, disabled }: StrokeFieldProps) => (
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
      <NumberInput unit="mm" value={value} issue={issue} onChange={onChange} disabled={disabled} />
    </Field.Root>
  </ProjectSettingCard.Content>
)
