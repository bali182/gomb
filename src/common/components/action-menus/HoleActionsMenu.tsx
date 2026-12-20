import { Box, IconButton, Menu, Portal, type IconButtonProps } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { PiDotsThreeVertical } from 'react-icons/pi'
import { useAssemblyTree } from '../../contexts/AssemblyTreeContext'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useEditorDialogsContext } from '../../contexts/EditorDialogsContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { portalRef } from '../../portalRefs'
import type { HoleSchema } from '../../schemas/hole'
import { treeNodeIdFactory } from '../../utils/factory/treeIdFactory'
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
import { AddHoleStitchLineMenuItem } from './HoleActionsMenuItems'

type HoleActionsMenuProps = {
  hole: HoleSchema
  size: IconButtonProps['size']
  onDelete?: (holeId: string) => void
}

export const HoleActionsMenu: FC<HoleActionsMenuProps> = ({ hole, size, onDelete = noop }) => {
  const { openDialog } = useEditorDialogsContext()
  const { selection } = useDrawAreaContext()
  const { expand } = useAssemblyTree()
  const { assembly, accessor } = useAssembly()
  const { deleteModelBindingFields, addStitchLine, cloneHole, deleteHole, flip } = useAssemblyOperations(assembly.id)

  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation()
  }, [])

  const handleAddStitchLine = useCallback((): void => {
    addStitchLine({ targetType: 'hole', targetId: hole.id })
    expand(treeNodeIdFactory.components.hole(hole.id))
  }, [addStitchLine, hole.id, expand])

  const hasBindings = useMemo<boolean>(() => accessor.binding.byModel(hole.id).length > 0, [accessor, hole.id])

  const handleDeleteBindings = useCallback((): void => {
    deleteModelBindingFields({ modelId: hole.id })
  }, [deleteModelBindingFields, hole.id])

  const handleEditBindings = useCallback((): void => {
    // Close the floating editor before its document mouseup listener can dismiss the dialog.
    selection.clearSelection()
    openDialog({ type: 'edit-bindings', source: hole })
  }, [selection, openDialog, hole])

  const handleClone = useCallback((): void => {
    cloneHole({ id: hole.id })
  }, [cloneHole, hole.id])

  const handleDelete = useCallback((): void => {
    deleteHole({ id: hole.id })
    onDelete(hole.id)
  }, [deleteHole, hole.id, onDelete])

  const handleFlipHorizontal = useCallback((): void => {
    flip({ model: hole, axis: 'horizontal' })
  }, [hole, flip])
  const handleFlipVertical = useCallback((): void => {
    flip({ model: hole, axis: 'vertical' })
  }, [hole, flip])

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
                <AddHoleStitchLineMenuItem onSelect={handleAddStitchLine} />
              </ActionsMenuSection>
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
