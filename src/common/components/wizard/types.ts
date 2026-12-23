import type { Dialog } from '@chakra-ui/react'
import type { PropsWithChildren, ReactNode } from 'react'
import type { IconType } from 'react-icons'

import type { IssueSchema } from '../../schemas/issues'
import type { LoadableSchema } from '../../schemas/loadable'

type WizardCommonProps<T, R> = {
  data: T
  onDataChange: (data: T) => void
  onSubmit: (data: T) => void
  result: LoadableSchema<R, readonly IssueSchema[]>
}

export type WizardProps<T, R> = PropsWithChildren<WizardCommonProps<T, R>>

export type WizardPageRegistration = {
  id: string
  title: string
  description?: string
  icon: IconType
  status: LoadableSchema<true, IssueSchema>
}

export type RegisteredWizardPage = WizardPageRegistration & {
  index: number
}

export type WizardApi<T> = {
  data: T
  setData: (data: T) => void
  pages: readonly WizardPageRegistration[]
  activePageId: string | undefined
  activePage: WizardPageRegistration | undefined
  activeIndex: number | undefined
  canGoTo: (id: string) => boolean
  canGoNext: boolean
  canGoBack: boolean
  isLastPage: boolean
  canSubmit: boolean
  submit: () => void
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

export type WizardNavigationProps = {
  backLabel: string
  nextLabel: string
  submitLabel: string
}

export type WizardDialogProps<T, R> = WizardCommonProps<T, R> & {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  title: string
  height?: Dialog.ContentProps['height']
  steps: ReactNode
  pages: ReactNode
  footer: ReactNode
}
