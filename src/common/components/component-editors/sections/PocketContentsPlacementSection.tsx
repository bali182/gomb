import { Icon } from '@chakra-ui/react'
import { useCallback, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { useAssembly } from '../../../hooks/useAssembly'
import { useTranslation } from '../../../hooks/useTranslation'
import type { HasPocketItemSchema, PocketOrientationSchema } from '../../../schemas/components'
import type { EditableSchema } from '../../../schemas/editable'
import type { IssuesSchema } from '../../../schemas/issues'
import { EditorNumberInput } from '../../common/EditorNumberInput'
import { SectionGroup } from '../../common/SectionGroup'
import { ItemCrossAxisOffsetIcon } from '../../icons/ItemCrossAxisOffsetIcon'
import { ItemOffsetDownIcon } from '../../icons/ItemOffsetDownIcon'
import { ItemOffsetLeftIcon } from '../../icons/ItemOffsetLeftIcon'
import { ItemOpeningOffsetIcon } from '../../icons/ItemOpeningOffsetIcon'

type PocketContentsPlacementSectionProps<T extends HasPocketItemSchema> = {
  modelId: string
  orientation: PocketOrientationSchema
  editable: EditableSchema<T>
  issues: IssuesSchema<T>
  onChange: (updated: EditableSchema<T>) => void
}

export const PocketContentsPlacementSection = <T extends HasPocketItemSchema>({
  modelId,
  orientation,
  editable,
  issues,
  onChange,
}: PocketContentsPlacementSectionProps<T>): ReactNode => {
  const { t } = useTranslation()
  const { isComputing } = useAssembly()

  const handleItemCrossAxisOffsetChange = useCallback(
    (itemCrossAxisOffset: string): void => {
      onChange({ ...editable, itemCrossAxisOffset })
    },
    [editable, onChange],
  )

  const handleItemOpeningOffsetChange = useCallback(
    (itemOpeningOffset: string): void => {
      onChange({ ...editable, itemOpeningOffset })
    },
    [editable, onChange],
  )

  return (
    <SectionGroup.Section>
      <SectionGroup.SectionHeader>{t.project.editors.sections.components.contents.title}</SectionGroup.SectionHeader>
      <SectionGroup.SectionRowTitle
        tooltip={t.project.editors.sections.components.contents.itemCrossAxisOffset.tooltip}
      >
        {t.project.editors.sections.components.contents.itemCrossAxisOffset.label}
      </SectionGroup.SectionRowTitle>
      <SectionGroup.SectionRowEditor issue={issues.itemCrossAxisOffset}>
        <EditorNumberInput
          modelId={modelId}
          field="itemCrossAxisOffset"
          startAddon={<Icon as={itemCrossAxisOffsetIcons[orientation]} size="sm" />}
          readOnly={isComputing}
          issue={issues.itemCrossAxisOffset}
          onChange={handleItemCrossAxisOffsetChange}
          unit="mm"
          value={editable.itemCrossAxisOffset}
        />
      </SectionGroup.SectionRowEditor>

      <SectionGroup.SectionRowTitle tooltip={t.project.editors.sections.components.contents.itemOpeningOffset.tooltip}>
        {t.project.editors.sections.components.contents.itemOpeningOffset.label}
      </SectionGroup.SectionRowTitle>
      <SectionGroup.SectionRowEditor issue={issues.itemOpeningOffset}>
        <EditorNumberInput
          modelId={modelId}
          field="itemOpeningOffset"
          startAddon={<Icon as={itemOpeningOffsetIcons[orientation]} size="sm" />}
          readOnly={isComputing}
          issue={issues.itemOpeningOffset}
          onChange={handleItemOpeningOffsetChange}
          unit="mm"
          value={editable.itemOpeningOffset}
        />
      </SectionGroup.SectionRowEditor>
    </SectionGroup.Section>
  )
}

const itemCrossAxisOffsetIcons: Record<PocketOrientationSchema, IconType> = {
  up: ItemCrossAxisOffsetIcon,
  down: ItemCrossAxisOffsetIcon,
  left: ItemOffsetDownIcon,
  right: ItemOffsetDownIcon,
}

const itemOpeningOffsetIcons: Record<PocketOrientationSchema, IconType> = {
  up: ItemOpeningOffsetIcon,
  down: ItemOffsetDownIcon,
  left: ItemOffsetLeftIcon,
  right: ItemCrossAxisOffsetIcon,
}
