import { Icon, IconButton, TreeView } from '@chakra-ui/react'
import { useDraggable } from '@dnd-kit/core'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent } from 'react'
import { PiDotsSixVertical } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
import { getModelIconByType } from '../../utils/getModelIcon'
import { PocketItemActionsMenu } from '../action-menus/PocketItemActionsMenu'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'
import type { PocketItemTreeDragData } from '../component-tree/types/dragDataTypes'
import type { PocketItemTreeItemNode } from '../component-tree/types/nodeTypes'

type PocketItemTreeItemProps = {
  node: PocketItemTreeItemNode
  indexPath: number[]
  onSelect: () => void
  onDelete: (itemId: string) => void
}

export const PocketItemTreeItem: FC<PocketItemTreeItemProps> = ({ node, indexPath, onSelect, onDelete }) => {
  const { item } = node
  const { isComputing } = useAssembly()
  const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef } = useDraggable({
    data: { kind: 'pocket-item', indexPath, node } satisfies PocketItemTreeDragData,
    disabled: isComputing,
    id: `pocket-item:${node.id}`,
  })
  const handleDragHandleClick = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation()
  }, [])
  const PocketItemIcon = getModelIconByType(item.type)
  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      event.stopPropagation()
      onSelect()
    },
    [onSelect],
  )
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      // Route Enter and Space through onSelect only when the row itself has focus.
      if (event.target === event.currentTarget && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault()
        event.stopPropagation()
        onSelect()
      }
    },
    [onSelect],
  )

  return (
    <TreeView.Item
      ref={setNodeRef}
      data-pocket-item-id={item.id}
      h="9"
      py="0"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <TreeItemVisual
        icon={<Icon as={PocketItemIcon} size="sm" />}
        isPositioned={false}
        leading={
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
        }
        label={
          <TreeView.ItemText asChild>
            <TreeItemLabel>{item.name}</TreeItemLabel>
          </TreeView.ItemText>
        }
        trailing={<PocketItemActionsMenu itemId={item.id} onDelete={onDelete} />}
      />
    </TreeView.Item>
  )
}
