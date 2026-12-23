import { Button, HStack } from '@chakra-ui/react'

import type { WizardNavigationProps } from './types'
import { useWizard } from './useWizard'

export const WizardNavigation = ({ backLabel, nextLabel, submitLabel }: WizardNavigationProps) => {
  const { back, canGoBack, canGoNext, canSubmit, isLastPage } = useWizard()

  return (
    <HStack>
      <Button type="button" variant="outline" disabled={!canGoBack} onClick={back}>
        {backLabel}
      </Button>
      <Button type="submit" disabled={isLastPage ? !canSubmit : !canGoNext}>
        {isLastPage ? submitLabel : nextLabel}
      </Button>
    </HStack>
  )
}
