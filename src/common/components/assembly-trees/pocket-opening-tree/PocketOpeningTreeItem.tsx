import { TreeView, type TreeViewItemProps } from '@chakra-ui/react'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent, type ReactNode, type RefAttributes } from 'react'
import type { IconType } from 'react-icons'
import { PiCheck } from 'react-icons/pi'
import { useTranslation } from '../../../hooks/useTranslation'
import type { AssemblySchema } from '../../../schemas/subProject'
import type { PocketOpeningTreeItemNodeSchema } from '../../../schemas/treeNodes'
import type { TreeSelectionMode } from '../../common/tree/Tree'
import { disabledTreeItemStyles, multipleSelectedTreeItemStyles } from '../../common/tree/treeItemStyles'
import { TreeItemLabel, TreeItemVisual } from '../../common/tree/TreeItemVisual'
import { getAssemblyTreeNodeIcon } from '../getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from '../getAssemblyTreeNodeLabel'
import { TreeNodeIcon } from '../TreeNodeIcon'

type PocketOpeningTreeItemControlProps = TreeViewItemProps & RefAttributes<HTMLDivElement>

export type PocketOpeningTreeItemProps = {
  node: PocketOpeningTreeItemNodeSchema
  assembly: AssemblySchema
  selectionMode: TreeSelectionMode
  isSelectable: boolean
  onSelect: () => void
  controlProps?: PocketOpeningTreeItemControlProps
  dragHandle?: ReactNode
  dropIndicators?: ReactNode
  iconBadge?: IconType
  renderMenu?: (node: PocketOpeningTreeItemNodeSchema) => ReactNode
}

export const PocketOpeningTreeItem: FC<PocketOpeningTreeItemProps> = ({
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
  const { t } = useTranslation()
  const label = getAssemblyTreeNodeLabel({ node, assembly, t })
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
      data-pocket-opening-id={node.opening.id}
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
        icon={<TreeNodeIcon icon={getAssemblyTreeNodeIcon({ node, assembly })} badge={iconBadge} />}
        isPositioned={false}
        label={
          <TreeView.ItemText asChild>
            <TreeItemLabel>{label}</TreeItemLabel>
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
