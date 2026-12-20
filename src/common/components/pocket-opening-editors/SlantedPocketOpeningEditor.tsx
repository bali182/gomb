import { useCallback, useMemo, type FC } from 'react'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { usePocketOpeningLimitIssues } from '../../hooks/usePocketOpeningLimitIssues'
import { useTranslation } from '../../hooks/useTranslation'
import type { IssueSchema } from '../../schemas/issues'
import type { PocketOpeningSideSchema, SlantedPocketOpeningSchema } from '../../schemas/pocketOpening'
import { isDefined } from '../../utils/isDefined'
import { issueComparator } from '../../utils/issueUtils'
import { EditorNumberInput } from '../common/EditorNumberInput'
import { PocketOpeningSideSelect } from '../common/PocketOpeningSideSelect'
import { SectionGroup } from '../common/SectionGroup'
import { PocketOpeningEditorPreview } from './PocketOpeningEditorPreview'

export const SlantedPocketOpeningEditor: FC = () => {
  const { t } = useTranslation()
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<SlantedPocketOpeningSchema>()

  const opening = models[selectedModelId]
  const editable = editableModels[selectedModelId]
  const onChange = setModel[selectedModelId]

  const limitIssues = usePocketOpeningLimitIssues(opening)
  const issues = validationIssues[selectedModelId]

  const offsetIssues = useMemo<readonly IssueSchema[]>(
    () => [issues.slantOffset, ...(limitIssues.slantOffset ?? [])].filter(isDefined).sort(issueComparator),
    [issues.slantOffset, limitIssues.slantOffset],
  )

  const handleOffsetChange = useCallback(
    (offset: string): void => {
      onChange({ ...editable, slantOffset: offset })
    },
    [editable, onChange],
  )

  const handleSideChange = useCallback(
    (side: PocketOpeningSideSchema): void => {
      onChange({ ...editable, slantSide: side })
    },
    [editable, onChange],
  )

  return (
    <SectionGroup.Root>
      <PocketOpeningEditorPreview opening={opening} />
      <SectionGroup.Section>
        <SectionGroup.SectionHeader>
          {t.project.editors.sections.components.slantedPocketOpening.geometry.title}
        </SectionGroup.SectionHeader>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.slantedPocketOpening.geometry.slantSide.tooltip}
        >
          {t.project.editors.sections.components.slantedPocketOpening.geometry.slantSide.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={issues.slantSide}>
          <PocketOpeningSideSelect value={editable.slantSide} issue={issues.slantSide} onChange={handleSideChange} />
        </SectionGroup.SectionRowEditor>
        <SectionGroup.SectionRowTitle
          tooltip={t.project.editors.sections.components.slantedPocketOpening.geometry.slantOffset.tooltip}
        >
          {t.project.editors.sections.components.slantedPocketOpening.geometry.slantOffset.label}
        </SectionGroup.SectionRowTitle>
        <SectionGroup.SectionRowEditor issue={offsetIssues}>
          <EditorNumberInput
            modelId={editable.id}
            field="offset"
            value={editable.slantOffset}
            issue={offsetIssues[0]}
            onChange={handleOffsetChange}
            unit="mm"
          />
        </SectionGroup.SectionRowEditor>
      </SectionGroup.Section>
    </SectionGroup.Root>
  )
}
