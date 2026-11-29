import { Icon, TreeView, type TreeViewBranchControlProps } from '@chakra-ui/react'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent, type ReactNode, type RefAttributes } from 'react'
import { PiCheck } from 'react-icons/pi'
import { getModelIconByType } from '../../utils/getModelIcon'
import type { TreeSelectionMode } from '../common/tree/Tree'
import { TreeBranchTrigger } from '../common/tree/TreeBranchTrigger'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'
import { disabledTreeItemStyles, multipleSelectedTreeItemStyles } from '../common/tree/treeItemStyles'
import type { HoleTreeNode } from './types/nodeTypes'
import { getProjectTreeNodeLabel } from './utils/getProjectTreeNodeLabel'

type HoleTreeItemControlProps = TreeViewBranchControlProps & RefAttributes<HTMLDivElement>

export type HoleTreeItemProps = {
  node: HoleTreeNode
  selectionMode: TreeSelectionMode
  isSelectable: boolean
  onSelect: () => void
  controlProps?: HoleTreeItemControlProps
  dragHandle?: ReactNode
  dropIndicators?: ReactNode
  iconBadge?: ReactNode
  renderMenu?: (node: HoleTreeNode) => ReactNode
}

export const HoleTreeItem: FC<HoleTreeItemProps> = ({
  node,
  selectionMode,
  isSelectable,
  onSelect,
  controlProps,
  dragHandle,
  dropIndicators,
  iconBadge,
  renderMenu,
}) => {
  const ModelIcon = getModelIconByType(node.hole.type)
  const isExpandable = node.children.length > 0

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
      if (!isExpandable && (event.key === 'ArrowRight' || event.key === '*')) {
        event.preventDefault()
      }
    },
    [isExpandable, onSelect],
  )

  return (
    <TreeView.BranchControl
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
        trigger={<TreeBranchTrigger isExpandable={isExpandable} />}
        isPositioned={true}
        label={
          <TreeView.BranchText asChild>
            <TreeItemLabel>{getProjectTreeNodeLabel(node)}</TreeItemLabel>
          </TreeView.BranchText>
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
    </TreeView.BranchControl>
  )
}
