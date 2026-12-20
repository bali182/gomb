import { HStack, Link, Text } from '@chakra-ui/react'
import { useCallback, useMemo, type FC } from 'react'
import { PiYoutubeLogoFill } from 'react-icons/pi'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { usePocketOpeningLimitIssues } from '../../hooks/usePocketOpeningLimitIssues'
import { useTranslation } from '../../hooks/useTranslation'
import type { IssueSchema } from '../../schemas/issues'
import type { OpticalIllusionPocketOpeningSchema, PocketOpeningSideSchema } from '../../schemas/pocketOpening'
import { isDefined } from '../../utils/isDefined'
import { issueComparator } from '../../utils/issueUtils'
import { EditorNumberInput } from '../common/EditorNumberInput'
import { PocketOpeningSideSelect } from '../common/PocketOpeningSideSelect'
import { SectionGroup } from '../common/SectionGroup'
import { PocketOpeningEditorPreview } from './PocketOpeningEditorPreview'

export const OpticalIllusionPocketOpeningEditor: FC = () => {
  const { t } = useTranslation()
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<OpticalIllusionPocketOpeningSchema>()
  const opening = models[selectedModelId]
  const editable = editableModels[selectedModelId]
  const onChange = setModel[selectedModelId]
  const limitIssues = usePocketOpeningLimitIssues(opening)
  const issues = validationIssues[selectedModelId]

  const startInsetIssues = useMemo<readonly IssueSchema[]>(
    () =>
      [issues.illusionStartInset, ...(limitIssues.illusionStartInset ?? [])].filter(isDefined).sort(issueComparator),
    [issues.illusionStartInset, limitIssues.illusionStartInset],
  )

  const endInsetIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.illusionEndInset, ...(limitIssues.illusionEndInset ?? [])].filter(isDefined).sort(issueComparator),
    [issues.illusionEndInset, limitIssues.illusionEndInset],
  )

  const leadingRadiusIssues = useMemo<readonly IssueSchema[]>(
    () =>
      [issues.illusionLeadingRadius, ...(limitIssues.illusionLeadingRadius ?? [])]
        .filter(isDefined)
        .sort(issueComparator),
    [issues.illusionLeadingRadius, limitIssues.illusionLeadingRadius],
  )

  const trailingRadiusIssues = useMemo<readonly IssueSchema[]>(
    () =>
      [issues.illusionTrailingRadius, ...(limitIssues.illusionTrailingRadius ?? [])]
        .filter(isDefined)
        .sort(issueComparator),
    [issues.illusionTrailingRadius, limitIssues.illusionTrailingRadius],
  )

  const handleStartInsetChange = useCallback(
    (startInset: string): void => {
      onChange({ ...editable, illusionStartInset: startInset })
    },
    [editable, onChange],
  )

  const handleEndInsetChange = useCallback(
    (endInset: string): void => {
      onChange({ ...editable, illusionEndInset: endInset })
    },
    [editable, onChange],
  )

  const handleLeadingRadiusChange = useCallback(
    (leadingRadius: string): void => {
      onChange({ ...editable, illusionLeadingRadius: leadingRadius })
    },
    [editable, onChange],
  )

  const handleTrailingRadiusChange = useCallback(
    (trailingRadius: string): void => {
      onChange({ ...editable, illusionTrailingRadius: trailingRadius })
    },
    [editable, onChange],
  )

  const handleDirectionChange = useCallback(
    (direction: PocketOpeningSideSchema): void => {
      onChange({ ...editable, illusionSide: direction })
    },
    [editable, onChange],
  )

  return (
    <SectionGroup.Root>
      <PocketOpeningEditorPreview opening={opening} />
      <SectionGroup.Section>
        <SectionGroup.SectionHeader>
          {t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.title}
        </SectionGroup.SectionHeader>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.illusionSide.tooltip}
        >
          {t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.illusionSide.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={issues.illusionSide}>
          <PocketOpeningSideSelect
            value={editable.illusionSide}
            issue={issues.illusionSide}
            onChange={handleDirectionChange}
          />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={
            t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.illusionStartInset.tooltip
          }
        >
          {t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.illusionStartInset.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={startInsetIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="startInset"
            value={editable.illusionStartInset}
            issue={startInsetIssues[0]}
            onChange={handleStartInsetChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.illusionEndInset.tooltip}
        >
          {t.project.editors.sections.components.opticalIllusionPocketOpening.geometry.illusionEndInset.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={endInsetIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="endInset"
            value={editable.illusionEndInset}
            issue={endInsetIssues[0]}
            onChange={handleEndInsetChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
      </SectionGroup.Section>
      <SectionGroup.Section>
        <SectionGroup.SectionHeader>
          {t.project.editors.sections.components.opticalIllusionPocketOpening.cornerRadius.title}
        </SectionGroup.SectionHeader>
        <SectionGroup.SectionRowTitle
          tooltip={
            t.project.editors.sections.components.opticalIllusionPocketOpening.cornerRadius.illusionLeadingRadius
              .tooltip
          }
        >
          {t.project.editors.sections.components.opticalIllusionPocketOpening.cornerRadius.illusionLeadingRadius.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={leadingRadiusIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="leadingRadius"
            value={editable.illusionLeadingRadius}
            issue={leadingRadiusIssues[0]}
            onChange={handleLeadingRadiusChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={
            t.project.editors.sections.components.opticalIllusionPocketOpening.cornerRadius.illusionTrailingRadius
              .tooltip
          }
        >
          {t.project.editors.sections.components.opticalIllusionPocketOpening.cornerRadius.illusionTrailingRadius.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={trailingRadiusIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="trailingRadius"
            value={editable.illusionTrailingRadius}
            issue={trailingRadiusIssues[0]}
            onChange={handleTrailingRadiusChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
      </SectionGroup.Section>
      <SectionGroup.SectionFullWidthContent>
        <HStack justifyContent="center" flexWrap="wrap" gap="1.5" py="1" textStyle="xs" color="fg.muted">
          <HStack gap="1">
            <Text>{t.project.editors.sections.components.opticalIllusionPocketOpeningCredit.designBy}</Text>
            <Link href="https://corterleather.com/" target="_blank" rel="noopener noreferrer" fontWeight="bold">
              Corter Leather
            </Link>
          </HStack>
          <Text>•</Text>
          <HStack gap="1">
            <Link
              href="https://www.youtube.com/watch?v=_ujdI7Grl20"
              target="_blank"
              rel="noopener noreferrer"
              title="YouTube"
            >
              <PiYoutubeLogoFill /> YouTube
            </Link>
          </HStack>
        </HStack>
      </SectionGroup.SectionFullWidthContent>
    </SectionGroup.Root>
  )
}
