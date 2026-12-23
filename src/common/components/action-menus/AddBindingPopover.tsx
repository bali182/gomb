import { Icon, Popover, Portal } from '@chakra-ui/react'
import { useCallback, useState, type FC } from 'react'
import { PiPlusCircle } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
import { useTranslation } from '../../hooks/useTranslation'
import { portalRef } from '../../portalRefs'
import type { BindingFieldInputSchema } from '../../schemas/factory'
import { BindingFieldAdder } from '../binding-editors/BindingFieldAdder'
import { ResizableAccordionHeaderButton } from '../common/resizable-accordion/ResizableAccordionHeaderButtons'

type AddBindingPopoverProps = {
  onAdd: (field: BindingFieldInputSchema) => boolean
}

export const AddBindingPopover: FC<AddBindingPopoverProps> = ({ onAdd }) => {
  const { isComputing } = useAssembly()
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const handleOpenChange = useCallback((details: Popover.OpenChangeDetails): void => {
    setOpen(details.open)
  }, [])

  const handleAdd = useCallback(
    (field: BindingFieldInputSchema): void => {
      if (onAdd(field)) {
        setOpen(false)
      }
    },
    [onAdd],
  )

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange} size="xs" lazyMount unmountOnExit>
      <Popover.Trigger asChild>
        <ResizableAccordionHeaderButton disabled={isComputing}>
          <Icon as={PiPlusCircle} size="sm" />
          {t.project.editors.actions.bindings.add}
        </ResizableAccordionHeaderButton>
      </Popover.Trigger>
      <Portal container={portalRef}>
        <Popover.Positioner>
          <Popover.Content width="sm">
            <Popover.Title srOnly>{t.project.editors.actions.bindings.add}</Popover.Title>
            <Popover.Body>
              <BindingFieldAdder
                autoFocus
                defaultOpen
                title={t.project.editors.sections.bindings.addFields.firstFieldTitle}
                onAdd={handleAdd}
              />
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}
