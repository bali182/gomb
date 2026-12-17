import { Box, IconButton } from '@chakra-ui/react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useCallback, type FC, type MouseEvent } from 'react'
import { PiDotsSixVertical } from 'react-icons/pi'
import { usePocketItemEditorReference } from '../../../hooks/usePocketItemEditorReference'
import type { PocketItemReferenceTreeDragDataSchema } from '../../../schemas/dragData'
import type { PocketItemInsertionDropDataSchema } from '../../../schemas/dropData'
import { useTreeDragAndDropContext } from '../TreeDragAndDropContext'
import { ReorderDropIndicator } from './ComponentTreeDropIndicators'
import { PocketItemReferenceTreeItem, type PocketItemReferenceTreeItemProps } from './PocketItemReferenceTreeItem'

type EditorPocketItemReferenceTreeItemProps = PocketItemReferenceTreeItemProps & {
  indexPath: number[]
  isComputing: boolean
}

export const EditorPocketItemReferenceTreeItem: FC<EditorPocketItemReferenceTreeItemProps> = ({
  node,
  indexPath,
  isComputing,
  onSelect,
  isSelectable,
  ...props
}) => {
  const { activeDragData } = useTreeDragAndDropContext()
  const { item, pocketId, nextItemId } = node
  const { setPocketReference } = usePocketItemEditorReference(item.id)

  const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef } = useDraggable({
    data: { kind: 'pocket-item-reference', indexPath, node } satisfies PocketItemReferenceTreeDragDataSchema,
    disabled: isComputing,
    id: node.id,
  })

  const canAcceptDrop =
    !isComputing &&
    (activeDragData?.kind === 'pocket-item' ||
      (activeDragData?.kind === 'pocket-item-reference' && activeDragData.node.id !== node.id))

  const { isOver: isBeforeOver, setNodeRef: setBeforeRef } = useDroppable({
    data: {
      kind: 'pocket-item-insertion',
      componentId: pocketId,
      beforeItemId: item.id,
    } satisfies PocketItemInsertionDropDataSchema,
    disabled: !canAcceptDrop,
    id: `${node.id}:before`,
  })

  const { isOver: isAfterOver, setNodeRef: setAfterRef } = useDroppable({
    data: {
      kind: 'pocket-item-insertion',
      componentId: pocketId,
      beforeItemId: nextItemId,
    } satisfies PocketItemInsertionDropDataSchema,
    disabled: !canAcceptDrop,
    id: `${node.id}:after`,
  })

  const selectReference = useCallback((): void => {
    if (!isSelectable) {
      return
    }
    setPocketReference(pocketId)
    onSelect()
  }, [isSelectable, setPocketReference, pocketId, onSelect])

  const handleDragHandleClick = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation()
  }, [])

  const dragHandle = (
    <IconButton
      {...attributes}
      {...listeners}
      cursor={isDragging ? 'grabbing' : 'grab'}
      disabled={isComputing}
      onClick={handleDragHandleClick}
      ref={setActivatorNodeRef}
      size="2xs"
      variant="ghost"
      _hover={{ bg: 'transparent' }}
    >
      <PiDotsSixVertical />
    </IconButton>
  )

  const dropIndicators = (
    <>
      {canAcceptDrop && (
        <Box display="flex" flexDirection="column" inset="0" pointerEvents="none" position="absolute">
          <Box flex="1" ref={setBeforeRef} />
          <Box flex="1" ref={setAfterRef} />
        </Box>
      )}
      {isBeforeOver && <ReorderDropIndicator position="before" />}
      {isAfterOver && <ReorderDropIndicator position="after" />}
    </>
  )

  return (
    <PocketItemReferenceTreeItem
      {...props}
      node={node}
      isSelectable={isSelectable}
      onSelect={selectReference}
      controlProps={{ ref: setNodeRef, position: 'relative' }}
      dragHandle={dragHandle}
      dropIndicators={dropIndicators}
    />
  )
}
