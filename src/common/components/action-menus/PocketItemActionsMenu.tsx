import { Box, IconButton, Menu, Portal } from '@chakra-ui/react'
import { useCallback, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { portalRef } from '../../portalRefs'
import { ActionsMenuSection } from './ActionsMenuSection'
import { CloneMenuItem, DeleteMenuItem } from './CommonActionsMenuItems'
import { RotatePocketItemMenuItem } from './PocketItemActionsMenuItems'

type PocketItemActionsMenuProps = {
  itemId: string
  onDelete: (itemId: string) => void
}

export const PocketItemActionsMenu: FC<PocketItemActionsMenuProps> = ({ itemId, onDelete }) => {
  const { assembly, isComputing } = useAssembly()
  const { clonePocketItem, deletePocketItem, rotatePocketItem } = useAssemblyOperations(assembly.id)

  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleClone = useCallback((): void => {
    clonePocketItem({ id: itemId })
  }, [clonePocketItem, itemId])

  const handleRotate = useCallback((): void => {
    rotatePocketItem({ id: itemId })
  }, [rotatePocketItem, itemId])

  const handleDelete = useCallback((): void => {
    deletePocketItem({ id: itemId })
    onDelete(itemId)
  }, [deletePocketItem, itemId, onDelete])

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
                <RotatePocketItemMenuItem disabled={isComputing} onSelect={handleRotate} />
              </ActionsMenuSection>
              <ActionsMenuSection>
                <CloneMenuItem disabled={isComputing} onSelect={handleClone} />
                <DeleteMenuItem disabled={isComputing} onSelect={handleDelete} />
              </ActionsMenuSection>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
}
