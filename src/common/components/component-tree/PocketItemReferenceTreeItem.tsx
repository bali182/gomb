import { Icon, TreeView, type TreeViewItemProps } from '@chakra-ui/react'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent, type ReactNode, type RefAttributes } from 'react'
import { PiCheck } from 'react-icons/pi'
import type { AssemblySchema } from '../../schemas/subProject'
import type { TreeSelectionMode } from '../common/tree/Tree'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'
import { disabledTreeItemStyles, multipleSelectedTreeItemStyles } from '../common/tree/treeItemStyles'
import type { PocketItemReferenceTreeNode } from './types/nodeTypes'
import { getProjectTreeNodeIcon } from './utils/getProjectTreeNodeIcon'
import { getProjectTreeNodeLabel } from './utils/getProjectTreeNodeLabel'

type PocketItemReferenceTreeItemControlProps = TreeViewItemProps & RefAttributes<HTMLDivElement>

export type PocketItemReferenceTreeItemProps = {
  node: PocketItemReferenceTreeNode
  assembly: AssemblySchema
  selectionMode: TreeSelectionMode
  isSelectable: boolean
  onSelect: () => void
  controlProps?: PocketItemReferenceTreeItemControlProps
  dragHandle?: ReactNode
  dropIndicators?: ReactNode
  iconBadge?: ReactNode
  renderMenu?: (node: PocketItemReferenceTreeNode) => ReactNode
}

export const PocketItemReferenceTreeItem: FC<PocketItemReferenceTreeItemProps> = ({
  node,
  assembly,
  selectionMode,
  isSelectable,
  onSelect,
  controlProps,
  dragHandle,
  dropIndicators,
  iconBadge,
  renderMenu,
}) => {
  const ModelIcon = getProjectTreeNodeIcon(node, assembly)

  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      event.stopPropagation()
      onSelect()
    },
    [onSelect],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      if (event.target !== event.currentTarget) {
        return
      }
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        event.stopPropagation()
        onSelect()
      }
    },
    [onSelect],
  )

  return (
    <TreeView.Item
      {...controlProps}
      aria-disabled={!isSelectable}
      opacity={!isSelectable ? 0.4 : controlProps?.opacity}
      cursor={controlProps?.cursor}
      _selected={selectionMode === 'multiple' ? multipleSelectedTreeItemStyles : undefined}
      _disabled={disabledTreeItemStyles}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      py="0"
      h="9"
    >
      {dropIndicators}
      <TreeItemVisual
        icon={<Icon as={ModelIcon} size="sm" />}
        iconBadge={iconBadge}
        isPositioned={false}
        label={
          <TreeView.ItemText asChild>
            <TreeItemLabel>{getProjectTreeNodeLabel(node)}</TreeItemLabel>
          </TreeView.ItemText>
        }
        leading={dragHandle}
        trailing={
          selectionMode === 'multiple' ? (
            <TreeView.ItemIndicator>
              <PiCheck />
            </TreeView.ItemIndicator>
          ) : (
            renderMenu?.(node)
          )
        }
      />
    </TreeView.Item>
  )
}
