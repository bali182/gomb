import { createContext, useContext } from 'react'

import { required } from '../../utils/required'
import type { WizardContextValue } from './types'

export const WizardContext = createContext<WizardContextValue<unknown> | undefined>(undefined)

export const useWizardContext = <T>(): WizardContextValue<T> => {
  return required(useContext(WizardContext), 'useWizardContext requires a Wizard provider') as WizardContextValue<T>
}
