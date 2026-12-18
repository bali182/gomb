import { useCallback, useMemo } from 'react'

import type { TabsValueChangeDetails } from '@chakra-ui/react'
import { useFloatingEditorTabs } from './useFloatingEditorTabs'

type UseFloatingEditorTabResult = {
  activeTab: string
  onTabChange: (details: TabsValueChangeDetails) => void
}

type UseFloatingEditorTabParams = {
  modelId: string
  defaultTab: string
  tabs: Record<string, string>
}

export const useFloatingEditorTab = ({
  modelId,
  defaultTab,
  tabs,
}: UseFloatingEditorTabParams): UseFloatingEditorTabResult => {
  const { tabs: storedTabs, setTab } = useFloatingEditorTabs()
  const activeTab = storedTabs[modelId] ?? defaultTab

  const possibleTabs = useMemo<Set<string>>(() => new Set(Object.values(tabs)), [tabs])

  const onTabChange = useCallback(
    (details: TabsValueChangeDetails): void => {
      setTab(modelId, details.value)
    },
    [modelId, setTab],
  )

  return { activeTab: possibleTabs.has(activeTab) ? activeTab : defaultTab, onTabChange }
}
