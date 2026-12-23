import { useCallback, useLayoutEffect, useMemo, useState } from 'react'

import { Loadable } from '../../loadable'
import { isDefined } from '../../utils/isDefined'
import type { RegisteredWizardPage, WizardContextValue, WizardPageRegistration, WizardProps } from './types'
import { WizardContext } from './WizardContext'

const canAdvanceFrom = ({ status }: WizardPageRegistration): boolean =>
  status.type === 'loaded' || (status.type === 'failed-with-value' && status.error?.severity === 'warning')

export const Wizard = <T, R>({ data, onDataChange, onSubmit, result, children }: WizardProps<T, R>) => {
  const [registeredPages, setRegisteredPages] = useState<ReadonlyMap<string, RegisteredWizardPage>>(() => new Map())
  const [selectedPageId, setSelectedPageId] = useState<string>()
  const pages = useMemo<RegisteredWizardPage[]>(
    () => [...registeredPages.values()].sort((previous, next) => previous.index - next.index),
    [registeredPages],
  )
  const selectedPage = isDefined(selectedPageId) ? registeredPages.get(selectedPageId) : undefined
  const activePage = selectedPage ?? pages[0]
  const activePageId = activePage?.id
  const pageIndex = pages.findIndex((page) => page.id === activePageId)
  const activeIndex = pageIndex >= 0 ? pageIndex : undefined
  const nextPage = isDefined(activeIndex) ? pages[activeIndex + 1] : undefined
  const previousPage = isDefined(activeIndex) ? pages[activeIndex - 1] : undefined
  const navigationBlocked = !Loadable.isSettled(result)
  const isLastPage = isDefined(activeIndex) && activeIndex >= 0 && activeIndex === pages.length - 1
  const canSubmit = !navigationBlocked && isLastPage && pages.every(canAdvanceFrom)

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
      if (navigationBlocked || targetIndex === -1 || !isDefined(activeIndex)) {
        return false
      }
      if (targetIndex <= activeIndex) {
        return true
      }

      return pages.slice(0, targetIndex).every(canAdvanceFrom)
    },
    [activeIndex, navigationBlocked, pages],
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

  const submit = useCallback((): void => {
    if (canSubmit) {
      onSubmit(data)
    }
  }, [canSubmit, data, onSubmit])

  const value = useMemo<WizardContextValue<T>>(
    () => ({
      data,
      setData: onDataChange,
      pages,
      activePage,
      activePageId,
      activeIndex,
      canGoTo,
      canGoNext: isDefined(nextPage) && canGoTo(nextPage.id),
      canGoBack: !navigationBlocked && isDefined(previousPage),
      isLastPage,
      canSubmit,
      submit,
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
      activePage,
      activePageId,
      activeIndex,
      canGoTo,
      nextPage,
      navigationBlocked,
      previousPage,
      isLastPage,
      canSubmit,
      submit,
      goTo,
      next,
      back,
      registerPage,
      unregisterPage,
    ],
  )

  return <WizardContext.Provider value={value as WizardContextValue<unknown>}>{children}</WizardContext.Provider>
}
