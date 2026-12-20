import { useCallback, useMemo, type FC } from 'react'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { usePocketOpeningLimitIssues } from '../../hooks/usePocketOpeningLimitIssues'
import { useTranslation } from '../../hooks/useTranslation'
import type { IssueSchema } from '../../schemas/issues'
import type { RecessedPocketOpeningSchema } from '../../schemas/pocketOpening'
import { isDefined } from '../../utils/isDefined'
import { issueComparator } from '../../utils/issueUtils'
import { EditorNumberInput } from '../common/EditorNumberInput'
import { SectionGroup } from '../common/SectionGroup'
import { PocketOpeningEditorPreview } from './PocketOpeningEditorPreview'

export const RecessedPocketOpeningEditor: FC = () => {
  const { t } = useTranslation()
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<RecessedPocketOpeningSchema>()

  const opening = models[selectedModelId]
  const editable = editableModels[selectedModelId]
  const onChange = setModel[selectedModelId]

  const limitIssues = usePocketOpeningLimitIssues(opening)
  const issues = validationIssues[selectedModelId]

  const outerInsetIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.recessOuterInset, ...(limitIssues.recessOuterInset ?? [])].filter(isDefined).sort(issueComparator),
    [issues.recessOuterInset, limitIssues.recessOuterInset],
  )

  const innerOffsetIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.recessInnerOffset, ...(limitIssues.recessInnerOffset ?? [])].filter(isDefined).sort(issueComparator),
    [issues.recessInnerOffset, limitIssues.recessInnerOffset],
  )

  const depthIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.recessDepth, ...(limitIssues.recessDepth ?? [])].filter(isDefined).sort(issueComparator),
    [issues.recessDepth, limitIssues.recessDepth],
  )

  const outerRadiusIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.recessOuterRadius, ...(limitIssues.recessOuterRadius ?? [])].filter(isDefined).sort(issueComparator),
    [issues.recessOuterRadius, limitIssues.recessOuterRadius],
  )

  const innerRadiusIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.recessInnerRadius, ...(limitIssues.recessInnerRadius ?? [])].filter(isDefined).sort(issueComparator),
    [issues.recessInnerRadius, limitIssues.recessInnerRadius],
  )

  const handleOuterInsetChange = useCallback(
    (outerInset: string): void => {
      onChange({ ...editable, recessOuterInset: outerInset })
    },
    [editable, onChange],
  )

  const handleInnerOffsetChange = useCallback(
    (innerOffset: string): void => {
      onChange({ ...editable, recessInnerOffset: innerOffset })
    },
    [editable, onChange],
  )

  const handleDepthChange = useCallback(
    (depth: string): void => {
      onChange({ ...editable, recessDepth: depth })
    },
    [editable, onChange],
  )

  const handleOuterRadiusChange = useCallback(
    (outerRadius: string): void => {
      onChange({ ...editable, recessOuterRadius: outerRadius })
    },
    [editable, onChange],
  )

  const handleInnerRadiusChange = useCallback(
    (innerRadius: string): void => {
      onChange({ ...editable, recessInnerRadius: innerRadius })
    },
    [editable, onChange],
  )

  return (
    <SectionGroup.Root>
      <PocketOpeningEditorPreview opening={opening} />
      <SectionGroup.Section>
        <SectionGroup.SectionHeader>
          {t.project.editors.sections.components.recessedPocketOpening.geometry.title}
        </SectionGroup.SectionHeader>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.recessedPocketOpening.geometry.recessOuterInset.tooltip}
        >
          {t.project.editors.sections.components.recessedPocketOpening.geometry.recessOuterInset.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={outerInsetIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="outerInset"
            value={editable.recessOuterInset}
            issue={outerInsetIssues[0]}
            onChange={handleOuterInsetChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.recessedPocketOpening.geometry.recessInnerOffset.tooltip}
        >
          {t.project.editors.sections.components.recessedPocketOpening.geometry.recessInnerOffset.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={innerOffsetIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="innerOffset"
            value={editable.recessInnerOffset}
            issue={innerOffsetIssues[0]}
            onChange={handleInnerOffsetChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.recessedPocketOpening.geometry.recessDepth.tooltip}
        >
          {t.project.editors.sections.components.recessedPocketOpening.geometry.recessDepth.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={depthIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="depth"
            value={editable.recessDepth}
            issue={depthIssues[0]}
            onChange={handleDepthChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
      </SectionGroup.Section>
      <SectionGroup.Section>
        <SectionGroup.SectionHeader>
          {t.project.editors.sections.components.recessedPocketOpening.cornerRadius.title}
        </SectionGroup.SectionHeader>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.recessedPocketOpening.cornerRadius.recessOuterRadius.tooltip}
        >
          {t.project.editors.sections.components.recessedPocketOpening.cornerRadius.recessOuterRadius.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={outerRadiusIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="outerRadius"
            value={editable.recessOuterRadius}
            issue={outerRadiusIssues[0]}
            onChange={handleOuterRadiusChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.recessedPocketOpening.cornerRadius.recessInnerRadius.tooltip}
        >
          {t.project.editors.sections.components.recessedPocketOpening.cornerRadius.recessInnerRadius.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={innerRadiusIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="innerRadius"
            value={editable.recessInnerRadius}
            issue={innerRadiusIssues[0]}
            onChange={handleInnerRadiusChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
      </SectionGroup.Section>
    </SectionGroup.Root>
  )
}
