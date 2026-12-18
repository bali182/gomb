import { IconButton, TreeView } from '@chakra-ui/react'
import { useDraggable } from '@dnd-kit/core'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent } from 'react'
import { PiDotsSixVertical } from 'react-icons/pi'
import { useTranslation } from '../../../hooks/useTranslation'
import type { PocketItemTreeDragDataSchema } from '../../../schemas/dragData'
import type { AssemblySchema } from '../../../schemas/subProject'
import type { PocketItemTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { PocketItemActionsMenu } from '../../action-menus/PocketItemActionsMenu'
import { TreeItemLabel, TreeItemVisual } from '../../common/tree/TreeItemVisual'
import { getAssemblyTreeNodeIcon } from '../getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from '../getAssemblyTreeNodeLabel'
import { TreeNodeIcon } from '../TreeNodeIcon'

type PocketItemTreeItemProps = {
  node: PocketItemTreeItemNodeSchema
  assembly: AssemblySchema
  indexPath: number[]
  isComputing: boolean
  onSelect: () => void
  onDelete: (itemId: string) => void
}

export const PocketItemTreeItem: FC<PocketItemTreeItemProps> = ({
  node,
  assembly,
  indexPath,
  isComputing,
  onSelect,
  onDelete,
}) => {
  const { t } = useTranslation()
  const label = getAssemblyTreeNodeLabel({ node, assembly, t })
  const { item } = node
  const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef } = useDraggable({
    data: { kind: 'pocket-item', indexPath, node } satisfies PocketItemTreeDragDataSchema,
    disabled: isComputing,
    id: node.id,
  })
  const handleDragHandleClick = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation()
  }, [])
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
      data-tree-selection-id={node.id}
      h="9"
      py="0"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <TreeItemVisual
        icon={<TreeNodeIcon icon={getAssemblyTreeNodeIcon({ node, assembly })} />}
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
            <TreeItemLabel>{label}</TreeItemLabel>
          </TreeView.ItemText>
        }
        trailing={<PocketItemActionsMenu itemId={item.id} onDelete={onDelete} />}
      />
    </TreeView.Item>
  )
}
