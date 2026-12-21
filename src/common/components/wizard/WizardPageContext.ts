import { createContext, useContext } from 'react'

import { required } from '../../utils/required'
import type { WizardPageContextValue } from './types'

export const WizardPageContext = createContext<WizardPageContextValue | undefined>(undefined)

export const useWizardPageContext = (): WizardPageContextValue => {
  return required(useContext(WizardPageContext), 'useWizardPageContext requires a WizardPages provider')
}
