import { Box, IconButton, Menu, Portal } from '@chakra-ui/react'
import { useCallback, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { portalRef } from '../../portalRefs'
import { ActionsMenuSection } from './ActionsMenuSection'
import { DeleteMenuItem } from './CommonActionsMenuItems'

type PocketItemReferenceActionsMenuProps = {
  itemId: string
  pocketId: string
}

export const PocketItemReferenceActionsMenu: FC<PocketItemReferenceActionsMenuProps> = ({ itemId, pocketId }) => {
  const { assembly, isComputing } = useAssembly()
  const { removePocketItem } = useAssemblyOperations(assembly.id)

  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleDelete = useCallback((): void => {
    removePocketItem({ id: itemId, pocketId })
  }, [itemId, pocketId, removePocketItem])

  return (
    <Box onClick={handleClick}>
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton size="2xs" variant="ghost" disabled={isComputing}>
            <PiDotsThreeVertical />
          </IconButton>
        </Menu.Trigger>
        <Portal container={portalRef}>
          <Menu.Positioner>
            <Menu.Content>
              <ActionsMenuSection>
                <DeleteMenuItem disabled={isComputing} onSelect={handleDelete} />
              </ActionsMenuSection>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
}
