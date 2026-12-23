import { useMemo } from 'react'

import type { WizardApi } from './types'
import { useWizardContext } from './WizardContext'

export const useWizard = <T>(): WizardApi<T> => {
  const context = useWizardContext<T>()

  return useMemo<WizardApi<T>>(() => {
    const {
      data,
      setData,
      pages,
      activePageId,
      activeIndex,
      activePage,
      canGoTo,
      canGoNext,
      canGoBack,
      isLastPage,
      canSubmit,
      submit,
      goTo,
      next,
      back,
    } = context
    return {
      data,
      setData,
      pages,
      activePageId,
      activeIndex,
      activePage,
      canGoTo,
      canGoNext,
      canGoBack,
      isLastPage,
      canSubmit,
      submit,
      goTo,
      next,
      back,
    }
  }, [context])
}
