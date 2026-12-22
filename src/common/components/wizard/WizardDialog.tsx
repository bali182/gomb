import { Box, Dialog, IconButton, Portal } from '@chakra-ui/react'
import { useEffect, useId, type CSSProperties, type PropsWithChildren, type SubmitEvent } from 'react'
import { PiX } from 'react-icons/pi'

import { useCommandBlocker } from '../../hooks/useCommandBlocker'
import { Loadable } from '../../loadable'
import { portalRef } from '../../portalRefs'
import { isDefined } from '../../utils/isDefined'
import type { WizardDialogProps } from './types'
import { useWizard } from './useWizard'
import { Wizard } from './Wizard'

export const WizardDialog = <T, R>({
  isOpen,
  onOpenChange,
  title,
  height,
  data,
  onDataChange,
  onSubmit,
  result,
  steps,
  pages,
  footer,
}: WizardDialogProps<T, R>) => {
  const id = useId()
  const { block, unblock } = useCommandBlocker()

  useEffect(() => {
    if (!isOpen) {
      return
    }

    block(id)
    return () => unblock(id)
  }, [block, id, isOpen, unblock])

  const handleOpenChange = ({ open }: Dialog.OpenChangeDetails): void => {
    if (open || Loadable.isSettled(result)) {
      onOpenChange(open)
    }
  }

  const errorMessage = Loadable.hasError(result) ? result.error?.map((issue) => issue.message).join('\n') : undefined

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      closeOnEscape={Loadable.isSettled(result)}
      closeOnInteractOutside={Loadable.isSettled(result)}
      size="lg"
      placement="center"
      scrollBehavior="inside"
      unmountOnExit
    >
      <Portal container={portalRef}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Wizard data={data} onDataChange={onDataChange} onSubmit={onSubmit} result={result}>
            <Dialog.Content height={height} overflow="hidden">
              <Dialog.CloseTrigger asChild>
                <IconButton type="button" size="sm" variant="ghost" disabled={!Loadable.isSettled(result)}>
                  <PiX />
                </IconButton>
              </Dialog.CloseTrigger>
              <WizardDialogHeader title={title} errorMessage={errorMessage} />
              <WizardDialogForm>
                <Box flexShrink="0" px="6" pb="2">
                  {steps}
                </Box>
                <Dialog.Body asChild minH={0}>
                  <fieldset disabled={result.type === 'loading' || result.type === 'loading-with-value'}>
                    {pages}
                  </fieldset>
                </Dialog.Body>
                <Dialog.Footer flexShrink="0">{footer}</Dialog.Footer>
              </WizardDialogForm>
            </Dialog.Content>
          </Wizard>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

type WizardDialogHeaderProps = {
  title: string
  errorMessage: string | undefined
}

const WizardDialogHeader = ({ title, errorMessage }: WizardDialogHeaderProps) => {
  const { activePageId, pages } = useWizard()
  const hasErrorMessage = isDefined(errorMessage) && errorMessage.trim().length > 0
  const description = hasErrorMessage ? errorMessage : pages.find((page) => page.id === activePageId)?.description

  return (
    <Dialog.Header flexDirection="column">
      <Dialog.Title>{title}</Dialog.Title>
      {isDefined(description) && description.length > 0 && (
        <Dialog.Description color={hasErrorMessage ? 'fg.error' : undefined} whiteSpace="pre-line">
          {description}
        </Dialog.Description>
      )}
    </Dialog.Header>
  )
}

const formStyle: CSSProperties = {
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  minHeight: 0,
}

const WizardDialogForm = ({ children }: PropsWithChildren) => {
  const { isLastPage, next, submit } = useWizard()

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault()
    if (isLastPage) {
      submit()
      return
    }

    next()
  }

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      {children}
    </form>
  )
}
