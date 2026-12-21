import { Steps } from '@chakra-ui/react'

import { isDefined } from '../../utils/isDefined'
import { useWizard } from './useWizard'

export const WizardNavigation = () => {
  const { pages, activePageId, canGoTo, goTo } = useWizard()
  const activeIndex = pages.findIndex((page) => page.id === activePageId)
  if (activeIndex === -1) {
    return null
  }

  const handleStepChange = ({ step }: Steps.ChangeDetails): void => {
    const page = pages[step]
    if (isDefined(page)) {
      goTo(page.id)
    }
  }

  return (
    <Steps.Root count={pages.length} step={activeIndex} onStepChange={handleStepChange}>
      <Steps.List>
        {pages.map(({ id, title, icon: Icon }, index) => (
          <Steps.Item key={id} index={index}>
            <Steps.Trigger type="button" disabled={!canGoTo(id)}>
              <Steps.Indicator>
                <Icon />
              </Steps.Indicator>
              <Steps.Title>{title}</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
        ))}
      </Steps.List>
    </Steps.Root>
  )
}
