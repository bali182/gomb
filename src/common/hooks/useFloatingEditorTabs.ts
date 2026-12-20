import { useAtom } from 'jotai'
import { useCallback } from 'react'
import { floatingEditorTabsAtom } from '../state/floatingEditorTabsAtom'

type UseFloatingEditorTabsResult = {
  tabs: Partial<Record<string, string>>
  setTab: (modelId: string, tab: string) => void
}

export const useFloatingEditorTabs = (): UseFloatingEditorTabsResult => {
  const [tabs, setTabs] = useAtom(floatingEditorTabsAtom)

  const setTab = useCallback(
    (modelId: string, tab: string) => {
      setTabs((current: Partial<Record<string, string>>): Partial<Record<string, string>> => {
        if (current[modelId] === tab) {
          return current
        }
        return { ...current, [modelId]: tab }
      })
    },
    [setTabs],
  )

  return {
    tabs,
    setTab,
  }
}
