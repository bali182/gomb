import { TreeView, type TreeViewBranchControlProps } from '@chakra-ui/react'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent, type ReactNode, type RefAttributes } from 'react'
import type { IconType } from 'react-icons'
import { PiCheck } from 'react-icons/pi'
import { usePocketItemTemplates } from '../../../contexts/PocketItemTemplatesContext'
import { useTranslation } from '../../../hooks/useTranslation'
import type { AssemblyAccessorSchema } from '../../../schemas/accessors'
import type { ComponentTreeItemNodeSchema } from '../../../schemas/treeNodes'
import type { TreeSelectionMode } from '../../common/tree/Tree'
import { TreeBranchTrigger } from '../../common/tree/TreeBranchTrigger'
import { disabledTreeItemStyles, multipleSelectedTreeItemStyles } from '../../common/tree/treeItemStyles'
import { TreeItemLabel, TreeItemVisual } from '../../common/tree/TreeItemVisual'
import { getAssemblyTreeNodeIcon } from '../getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from '../getAssemblyTreeNodeLabel'
import { TreeNodeIcon } from '../TreeNodeIcon'

type ComponentTreeItemControlProps = TreeViewBranchControlProps & RefAttributes<HTMLDivElement>

export type ComponentTreeItemProps = {
  node: ComponentTreeItemNodeSchema
  accessor: AssemblyAccessorSchema
  selectionMode: TreeSelectionMode
  isSelectable: boolean
  onSelect: () => void
  controlProps?: ComponentTreeItemControlProps
  dragHandle?: ReactNode
  dropIndicators?: ReactNode
  iconBadge?: IconType
  renderMenu?: (node: ComponentTreeItemNodeSchema) => ReactNode
}

export const ComponentTreeItem: FC<ComponentTreeItemProps> = ({
  node,
  accessor,
  selectionMode,
  isSelectable,
  onSelect,
  controlProps,
  dragHandle,
  dropIndicators,
  iconBadge,
  renderMenu,
}) => {
  const { t } = useTranslation()
  const { inferPocketItemType } = usePocketItemTemplates()
  const label = getAssemblyTreeNodeLabel(node, { t })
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
      data-tree-selection-id={node.id}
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
        icon={
          <TreeNodeIcon icon={getAssemblyTreeNodeIcon(node, { accessor, inferPocketItemType })} badge={iconBadge} />
        }
        trigger={<TreeBranchTrigger isExpandable={isExpandable} />}
        isPositioned={true}
        label={
          <TreeView.BranchText asChild>
            <TreeItemLabel>{label}</TreeItemLabel>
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
