import { Box, IconButton, IconButtonProps, Menu, Portal } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useEditorDialogsContext } from '../../contexts/EditorDialogsContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { portalRef } from '../../portalRefs'
import type { ComponentSchema } from '../../schemas/components'
import type { StitchLineSchema } from '../../schemas/stitching'
import { noop } from '../../utils/noop'
import { ActionsMenuSection } from './ActionsMenuSection'
import {
  CloneMenuItem,
  DeleteBindingsMenuItem,
  DeleteMenuItem,
  EditBindingsMenuItem,
  FlipHorizontalMenuItem,
  FlipVerticalMenuItem,
} from './CommonActionsMenuItems'

type StitchLineActionsMenuProps = {
  stitchLine: StitchLineSchema
  size: IconButtonProps['size']
  onAddChild?: (parentId: string, type: ComponentSchema['type']) => void
  onAddStitchLine?: (componentId: string, type: StitchLineSchema['type']) => void
  onDelete?: (stitchLineId: string) => void
}

export const StitchLineActionsMenu: FC<StitchLineActionsMenuProps> = ({ stitchLine, size, onDelete = noop }) => {
  const { openDialog } = useEditorDialogsContext()
  const { selection } = useDrawAreaContext()
  const { assembly, accessor } = useAssembly()
  const { deleteModelBindingFields, cloneStitchLine, deleteStitchLine, flip } = useAssemblyOperations(assembly.id)

  const handleActionsClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleDelete = useCallback((): void => {
    deleteStitchLine({ id: stitchLine.id })
    onDelete(stitchLine.id)
  }, [deleteStitchLine, stitchLine.id, onDelete])

  const hasBindings = useMemo<boolean>(
    () => accessor.binding.byModel(stitchLine.id).length > 0,
    [accessor, stitchLine.id],
  )

  const handleDeleteBindings = useCallback((): void => {
    deleteModelBindingFields({ modelId: stitchLine.id })
  }, [deleteModelBindingFields, stitchLine.id])

  const handleEditBindings = useCallback((): void => {
    // Close the floating editor before its document mouseup listener can dismiss the dialog.
    selection.clearSelection()
    openDialog({ type: 'edit-bindings', source: stitchLine })
  }, [selection, openDialog, stitchLine])

  const handleClone = useCallback((): void => {
    cloneStitchLine({ id: stitchLine.id })
  }, [cloneStitchLine, stitchLine.id])

  const handleFlipHorizontal = useCallback((): void => {
    flip({ model: stitchLine, axis: 'horizontal' })
  }, [stitchLine, flip])

  const handleFlipVertical = useCallback((): void => {
    flip({ model: stitchLine, axis: 'vertical' })
  }, [stitchLine, flip])

  return (
    <Box onClick={handleActionsClick}>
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
                <FlipHorizontalMenuItem onSelect={handleFlipHorizontal} />
                <FlipVerticalMenuItem onSelect={handleFlipVertical} />
              </ActionsMenuSection>
              <ActionsMenuSection>
                <EditBindingsMenuItem onSelect={handleEditBindings} />
                <DeleteBindingsMenuItem disabled={!hasBindings} onSelect={handleDeleteBindings} />
              </ActionsMenuSection>
              <ActionsMenuSection>
                <CloneMenuItem onSelect={handleClone} />
                <DeleteMenuItem onSelect={handleDelete} />
              </ActionsMenuSection>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  )
}
