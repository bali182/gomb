import { Icon, Tabs, type TabsValueChangeDetails } from '@chakra-ui/react'
import { useCallback, useLayoutEffect, type FC } from 'react'
import { PiInfo } from 'react-icons/pi'
import { PocketEditorTabs } from '../../constants/editorTabs'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useEditableModelsContext } from '../../contexts/EditableModelsContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useCombinedIssues } from '../../hooks/useCombinedIssues'
import { useComponentLimitIssues } from '../../hooks/useComponentLimitIssues'
import { useFloatingEditorTab } from '../../hooks/useFloatingEditorTab'
import { useFloatingEditorTabs } from '../../hooks/useFloatingEditorTabs'
import { useTranslation } from '../../hooks/useTranslation'
import type { TPocketSchema } from '../../schemas/components'
import type { IssuesSchema } from '../../schemas/issues'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { selection as selectionIds } from '../../utils/selection/selection'
import { CommonEmptyState } from '../common/CommonEmptyState'
import { EditorNumberInput } from '../common/EditorNumberInput'
import { SectionGroup } from '../common/SectionGroup'
import { TPocketTabWidthIcon } from '../icons/TPocketTabWidthIcon'
import { TPocketTaperIcon } from '../icons/TPocketTaperIcon'
import { PocketContentsPlacementSection } from './sections/PocketContentsPlacementSection'
import { PocketItemsSection } from './sections/PocketItemsSection'
import { PocketOpeningSection } from './sections/PocketOpeningSection'
export const TPocketEditor: FC = () => {
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<TPocketSchema>()

  const component = models[selectedModelId]
  const { accessor } = useAssembly()
  const items = component.itemIds.map(accessor.optional.pocketItem.byId).filter(isDefined)
  const parent = narrowers.assert.pocketCluster(accessor.component.parent(component.id))
  const editable = editableModels[selectedModelId]
  const onChange = setModel[selectedModelId]
  const limitIssues = useComponentLimitIssues(component)

  const issues = useCombinedIssues<TPocketSchema>(
    validationIssues[selectedModelId],
    limitIssues as IssuesSchema<TPocketSchema>,
  )

  const { t } = useTranslation()
  const { selection } = useDrawAreaContext()
  const { selected, select } = selection
  const { setTab } = useFloatingEditorTabs()
  const referencePocketId =
    isDefined(selected) && selectionIds.is.pocketItemReference(selected)
      ? selectionIds.resolve.pocketItemReference(accessor, selected)?.[0].id
      : undefined
  const { activeTab, onTabChange } = useFloatingEditorTab({
    modelId: component.id,
    defaultTab: PocketEditorTabs.layout,
    tabs: PocketEditorTabs,
  })
  useLayoutEffect(() => {
    if (referencePocketId === component.id) {
      setTab(component.id, PocketEditorTabs.contents)
    }
  }, [component.id, referencePocketId, selected, setTab])

  const handleTabChange = useCallback(
    (details: TabsValueChangeDetails): void => {
      onTabChange(details)
      select(selectionIds.create.tPocket(component.id))
    },
    [component.id, onTabChange, select],
  )

  const handleOpeningIdChange = useCallback(
    (openingId: string): void => onChange({ ...editable, openingId }),
    [editable, onChange],
  )
  const handleTabWidthChange = useCallback(
    (tPocketTabWidth: string): void => onChange({ ...editable, tPocketTabWidth }),
    [editable, onChange],
  )
  const handleTaperChange = useCallback(
    (tPocketTaper: string): void => onChange({ ...editable, tPocketTaper }),
    [editable, onChange],
  )
  return (
    <Tabs.Root value={activeTab} onValueChange={handleTabChange}>
      <Tabs.List alignItems="center" pr="2">
        <Tabs.Trigger value={PocketEditorTabs.layout}>{t.project.editors.tabs.components.layout}</Tabs.Trigger>
        <Tabs.Trigger value={PocketEditorTabs.contents}>{t.project.editors.tabs.components.contents}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value={PocketEditorTabs.layout} pt={0}>
        <SectionGroup.Root>
          <SectionGroup.Section>
            <SectionGroup.SectionHeader>
              {t.project.editors.sections.components.tPocket.title}
            </SectionGroup.SectionHeader>
            <SectionGroup.SectionRowTitle
              tooltip={t.project.editors.sections.components.tPocket.tPocketTabWidth.tooltip}
            >
              {t.project.editors.sections.components.tPocket.tPocketTabWidth.label}
            </SectionGroup.SectionRowTitle>
            <SectionGroup.SectionRowEditor issue={issues.tPocketTabWidth}>
              <EditorNumberInput
                modelId={editable.id}
                field="tPocketTabWidth"
                startAddon={<Icon as={TPocketTabWidthIcon} size="sm" />}
                unit="mm"
                value={editable.tPocketTabWidth}
                issue={issues.tPocketTabWidth}
                onChange={handleTabWidthChange}
              />
            </SectionGroup.SectionRowEditor>
            <SectionGroup.SectionRowTitle tooltip={t.project.editors.sections.components.tPocket.tPocketTaper.tooltip}>
              {t.project.editors.sections.components.tPocket.tPocketTaper.label}
            </SectionGroup.SectionRowTitle>
            <SectionGroup.SectionRowEditor issue={issues.tPocketTaper}>
              <EditorNumberInput
                modelId={editable.id}
                field="tPocketTaper"
                startAddon={<Icon as={TPocketTaperIcon} size="sm" />}
                unit="mm"
                value={editable.tPocketTaper}
                issue={issues.tPocketTaper}
                onChange={handleTaperChange}
              />
            </SectionGroup.SectionRowEditor>
          </SectionGroup.Section>
          <PocketOpeningSection
            pocketId={component.id}
            openingId={editable.openingId}
            onOpeningIdChange={handleOpeningIdChange}
          />
        </SectionGroup.Root>
      </Tabs.Content>
      <Tabs.Content value={PocketEditorTabs.contents} pt={0}>
        {items.length === 0 ? (
          <CommonEmptyState
            size="sm"
            icon={<PiInfo />}
            title={t.project.editors.sections.components.contents.emptyTitle}
            description={t.project.editors.sections.components.contents.emptyDescription}
          />
        ) : (
          <SectionGroup.Root>
            <PocketItemsSection pocketId={editable.id} items={items} />
            <PocketContentsPlacementSection<TPocketSchema>
              modelId={editable.id}
              orientation={parent.orientation}
              editable={editable}
              issues={issues}
              onChange={onChange}
            />
          </SectionGroup.Root>
        )}
      </Tabs.Content>
    </Tabs.Root>
  )
}
