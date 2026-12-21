import { useCallback, useLayoutEffect, useMemo, useState } from 'react'

import { isDefined } from '../../utils/isDefined'
import type { RegisteredWizardPage, WizardContextValue, WizardProps } from './types'
import { WizardContext } from './WizardContext'

export const Wizard = <T,>({ data, onDataChange, children }: WizardProps<T>) => {
  const [registeredPages, setRegisteredPages] = useState<ReadonlyMap<string, RegisteredWizardPage>>(() => new Map())
  const [selectedPageId, setSelectedPageId] = useState<string>()
  const pages = useMemo<RegisteredWizardPage[]>(
    () => [...registeredPages.values()].sort((previous, next) => previous.index - next.index),
    [registeredPages],
  )
  const activePageId = isDefined(selectedPageId) && registeredPages.has(selectedPageId) ? selectedPageId : pages[0]?.id
  const activeIndex = pages.findIndex((page) => page.id === activePageId)
  const nextPage = pages[activeIndex + 1]
  const previousPage = pages[activeIndex - 1]

  useLayoutEffect(() => {
    if (activePageId !== selectedPageId) {
      setSelectedPageId(activePageId)
    }
  }, [activePageId, selectedPageId])

  const registerPage = useCallback((page: RegisteredWizardPage): void => {
    setRegisteredPages((current) => new Map(current).set(page.id, page))
  }, [])

  const unregisterPage = useCallback((id: string): void => {
    setRegisteredPages((current) => {
      if (!current.has(id)) {
        return current
      }

      const updatedPages = new Map(current)
      updatedPages.delete(id)
      return updatedPages
    })
  }, [])

  const canGoTo = useCallback(
    (id: string): boolean => {
      const targetIndex = pages.findIndex((page) => page.id === id)
      if (targetIndex === -1) {
        return false
      }
      if (targetIndex <= activeIndex) {
        return true
      }

      return pages.slice(0, targetIndex).every(({ status }) => {
        return status.type === 'loaded' || (status.type === 'failed-with-value' && status.error?.severity === 'warning')
      })
    },
    [activeIndex, pages],
  )

  const goTo = useCallback(
    (id: string): void => {
      if (canGoTo(id)) {
        setSelectedPageId(id)
      }
    },
    [canGoTo],
  )

  const next = useCallback((): void => {
    if (isDefined(nextPage)) {
      goTo(nextPage.id)
    }
  }, [goTo, nextPage])

  const back = useCallback((): void => {
    if (isDefined(previousPage)) {
      goTo(previousPage.id)
    }
  }, [goTo, previousPage])

  const value = useMemo<WizardContextValue<T>>(
    () => ({
      data,
      setData: onDataChange,
      pages,
      activePageId,
      canGoTo,
      canGoNext: isDefined(nextPage) && canGoTo(nextPage.id),
      canGoBack: isDefined(previousPage),
      goTo,
      next,
      back,
      registerPage,
      unregisterPage,
    }),
    [
      data,
      onDataChange,
      pages,
      activePageId,
      canGoTo,
      nextPage,
      previousPage,
      goTo,
      next,
      back,
      registerPage,
      unregisterPage,
    ],
  )

  return <WizardContext.Provider value={value as WizardContextValue<unknown>}>{children}</WizardContext.Provider>
}
