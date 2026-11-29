import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, type FC, type ReactNode } from 'react'
import { Tree, type TreeNodeRenderProps, type TreeSelectionMode } from '../common/tree/Tree'
import { EditorPocketOpeningTreeItem } from './EditorPocketOpeningTreeItem'
import { PocketOpeningTreeItem } from './PocketOpeningTreeItem'
import type { PocketOpeningTreeItemNode, PocketOpeningTreeNode } from './types/nodeTypes'

type PocketOpeningTreeProps = {
  collection: TreeCollection<PocketOpeningTreeNode>
  selection: string[]
  onSelectionChange: (selection: string[]) => void
  selectionMode: TreeSelectionMode
  isNodeSelectable?: (node: PocketOpeningTreeNode) => boolean
  defaultPocketOpeningId?: string
  hasDragAndDrop: boolean
  renderMenu?: (node: PocketOpeningTreeItemNode) => ReactNode
  renderIconBadge?: (node: PocketOpeningTreeItemNode) => ReactNode
}

export const PocketOpeningTree: FC<PocketOpeningTreeProps> = ({
  collection,
  selection,
  onSelectionChange,
  selectionMode,
  isNodeSelectable,
  defaultPocketOpeningId,
  hasDragAndDrop,
  renderMenu,
  renderIconBadge,
}) => {
  const renderNode = useCallback(
    ({
      node,
      indexPath,
      selectionMode,
      isSelectable,
      onSelect,
    }: TreeNodeRenderProps<PocketOpeningTreeNode>): ReactNode => {
      switch (node.kind) {
        case 'root':
          return null
        case 'pocket-opening':
          return hasDragAndDrop ? (
            <EditorPocketOpeningTreeItem
              node={node}
              indexPath={indexPath}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              defaultPocketOpeningId={defaultPocketOpeningId}
              renderMenu={renderMenu}
            />
          ) : (
            <PocketOpeningTreeItem
              node={node}
              iconBadge={renderIconBadge?.(node)}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              defaultPocketOpeningId={defaultPocketOpeningId}
              renderMenu={renderMenu}
            />
          )
      }
    },
    [defaultPocketOpeningId, hasDragAndDrop, renderMenu, renderIconBadge],
  )
  return (
    <Tree<PocketOpeningTreeNode>
      collection={collection}
      selection={selection}
      onSelectionChange={onSelectionChange}
      selectionMode={selectionMode}
      isNodeSelectable={isNodeSelectable}
      renderNode={renderNode}
    />
  )
}
