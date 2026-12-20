import { Box, IconButton, Menu, Portal, type IconButtonProps } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useEditorDialogsContext } from '../../contexts/EditorDialogsContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { portalRef } from '../../portalRefs'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import { noop } from '../../utils/noop'
import { ActionsMenuSection } from './ActionsMenuSection'
import { CloneMenuItem, DeleteBindingsMenuItem, DeleteMenuItem, EditBindingsMenuItem } from './CommonActionsMenuItems'
import { SetDefaultPocketOpeningMenuItem } from './PocketOpeningActionsMenuItems'

type PocketOpeningActionsMenuProps = {
  opening: PocketOpeningSchema
  size: IconButtonProps['size']
  onDelete?: (openingId: string) => void
}

export const PocketOpeningActionsMenu: FC<PocketOpeningActionsMenuProps> = ({ opening, size, onDelete = noop }) => {
  const { openDialog } = useEditorDialogsContext()
  const { selection } = useDrawAreaContext()
  const { assembly, accessor } = useAssembly()
  const { deleteModelBindingFields, clonePocketOpening, deletePocketOpening, setDefaultPocketOpening } =
    useAssemblyOperations(assembly.id)
  const isDefault = assembly.defaultPocketOpening === opening.id

  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleSetDefault = useCallback((): void => {
    setDefaultPocketOpening({ id: opening.id })
  }, [opening.id, setDefaultPocketOpening])

  const handleDelete = useCallback((): void => {
    deletePocketOpening({ id: opening.id })
    onDelete(opening.id)
  }, [deletePocketOpening, onDelete, opening.id])

  const hasBindings = useMemo<boolean>(() => accessor.binding.byModel(opening.id).length > 0, [accessor, opening.id])

  const handleDeleteBindings = useCallback((): void => {
    deleteModelBindingFields({ modelId: opening.id })
  }, [deleteModelBindingFields, opening.id])

  const handleEditBindings = useCallback((): void => {
    // Close the floating editor before its document mouseup listener can dismiss the dialog.
    selection.clearSelection()
    openDialog({ type: 'edit-bindings', source: opening })
  }, [selection, openDialog, opening])

  const handleClone = useCallback((): void => {
    clonePocketOpening({ id: opening.id })
  }, [clonePocketOpening, opening.id])

  return (
    <Box onClick={handleClick}>
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton size={size} variant="ghost">
            <PiDotsThreeVertical />
          </IconButton>
        </Menu.Trigger>
        <Portal container={portalRef}>
          <Menu.Positioner>
            <Menu.Content>
              <ActionsMenuSection>
                <SetDefaultPocketOpeningMenuItem disabled={isDefault} onSelect={handleSetDefault} />
              </ActionsMenuSection>
              <ActionsMenuSection>
                <EditBindingsMenuItem onSelect={handleEditBindings} />
                <DeleteBindingsMenuItem disabled={!hasBindings} onSelect={handleDeleteBindings} />
              </ActionsMenuSection>
              <ActionsMenuSection>
                <CloneMenuItem onSelect={handleClone} />
                <DeleteMenuItem disabled={isDefault} onSelect={handleDelete} />
              </ActionsMenuSection>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
}
