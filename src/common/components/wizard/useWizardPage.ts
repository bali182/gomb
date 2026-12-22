import { useLayoutEffect, useMemo } from 'react'

import type { WizardPageApi, WizardPageRegistration } from './types'
import { useWizardContext } from './WizardContext'
import { useWizardPageContext } from './WizardPageContext'

export const useWizardPage = ({ id, title, description, icon, status }: WizardPageRegistration): WizardPageApi => {
  const { activePageId, registerPage, unregisterPage } = useWizardContext()
  const { index } = useWizardPageContext()

  useLayoutEffect(() => {
    registerPage({ id, title, description, icon, status, index })
  }, [registerPage, id, title, description, icon, status, index])

  useLayoutEffect(() => {
    return () => unregisterPage(id)
  }, [unregisterPage, id])

  return useMemo(
    (): WizardPageApi => ({
      isActive: activePageId === id,
    }),
    [activePageId, id],
  )
}
