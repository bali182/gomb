import { Tabs, type TabsValueChangeDetails } from '@chakra-ui/react'
import { useCallback, useLayoutEffect, useMemo, type FC } from 'react'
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
import type { HasCornerRadiusSchema } from '../../schemas/common'
import type { FrontPocketSchema } from '../../schemas/components'
import type { IssuesSchema } from '../../schemas/issues'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { selection as selectionIds } from '../../utils/selection/selection'
import { CommonEmptyState } from '../common/CommonEmptyState'
import { SectionGroup } from '../common/SectionGroup'
import { CornerRadiusSection } from './sections/CornerRadiusSection'
import { LayoutSection } from './sections/LayoutSection'
import { PocketContentsPlacementSection } from './sections/PocketContentsPlacementSection'
import { PocketItemsSection } from './sections/PocketItemsSection'
import { PocketOpeningSection } from './sections/PocketOpeningSection'

export const FrontPocketEditor: FC = () => {
  const { t } = useTranslation()
  const { selectedModelId, models, editableModels, validationIssues, setModel } =
    useEditableModelsContext<FrontPocketSchema>()
  const component = models[selectedModelId]
  const { accessor } = useAssembly()
  const items = component.itemIds.map(accessor.optional.pocketItem.byId).filter(isDefined)
  const parent = narrowers.assert.pocketCluster(accessor.component.parent(component.id))
  const editable = editableModels[selectedModelId]
  const onChange = setModel[selectedModelId]
  const limitIssues = useComponentLimitIssues(component)

  const issues = useCombinedIssues<FrontPocketSchema>(
    validationIssues[selectedModelId],
    limitIssues as IssuesSchema<FrontPocketSchema>,
  )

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
      select(selectionIds.create.frontPocket(component.id))
    },
    [component.id, onTabChange, select],
  )

  const handleOpeningIdChange = useCallback(
    (openingId: string): void => onChange({ ...editable, openingId }),
    [editable, onChange],
  )

  const disabledFields = useMemo<readonly (keyof HasCornerRadiusSchema)[]>(() => {
    switch (parent.orientation) {
      case 'up':
        return ['topLeftRadius', 'topRightRadius']
      case 'down':
        return ['bottomLeftRadius', 'bottomRightRadius']
      case 'left':
        return ['topLeftRadius', 'bottomLeftRadius']
      case 'right':
        return ['topRightRadius', 'bottomRightRadius']
    }
  }, [parent.orientation])
  return (
    <Tabs.Root value={activeTab} onValueChange={handleTabChange}>
      <Tabs.List alignItems="center" pr="2">
        <Tabs.Trigger value={PocketEditorTabs.layout}>{t.project.editors.tabs.components.layout}</Tabs.Trigger>
        <Tabs.Trigger value={PocketEditorTabs.contents}>{t.project.editors.tabs.components.contents}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value={PocketEditorTabs.layout} pt={0}>
        <SectionGroup.Root>
          <CornerRadiusSection<FrontPocketSchema>
            modelId={editable.id}
            editable={editable}
            issues={issues}
            onChange={onChange}
            disabledFields={disabledFields}
          />
          <LayoutSection
            modelId={editable.id}
            component={component}
            editable={editable}
            issues={issues}
            onChange={onChange}
          />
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
            <PocketContentsPlacementSection<FrontPocketSchema>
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
