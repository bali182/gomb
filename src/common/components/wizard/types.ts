import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { IconType } from 'react-icons'

import type { IssueSchema } from '../../schemas/issues'
import type { LoadableSchema } from '../../schemas/loadable'

export type WizardProps<T> = {
  data: T
  onDataChange: Dispatch<SetStateAction<T>>
  children: ReactNode
}

export type WizardPageRegistration = {
  id: string
  title: string
  icon: IconType
  status: LoadableSchema<true, IssueSchema>
}

export type RegisteredWizardPage = WizardPageRegistration & {
  index: number
}

export type WizardApi<T> = {
  data: T
  setData: Dispatch<SetStateAction<T>>
  pages: readonly WizardPageRegistration[]
  activePageId: string | undefined
  canGoTo: (id: string) => boolean
  canGoNext: boolean
  canGoBack: boolean
  goTo: (id: string) => void
  next: () => void
  back: () => void
}

export type WizardContextValue<T> = WizardApi<T> & {
  registerPage: (page: RegisteredWizardPage) => void
  unregisterPage: (id: string) => void
}

export type WizardPageContextValue = {
  index: number
}

export type WizardPageApi = {
  isActive: boolean
}
