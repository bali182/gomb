import { Children, type PropsWithChildren } from 'react'

import { WizardPageContext } from './WizardPageContext'

export const WizardPages = ({ children }: PropsWithChildren) =>
  Children.map(children, (page, index) => (
    <WizardPageContext.Provider value={{ index }}>{page}</WizardPageContext.Provider>
  ))
