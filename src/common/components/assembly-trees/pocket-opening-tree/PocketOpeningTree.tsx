import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, type FC, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import type { AssemblyAccessorSchema } from '../../../schemas/accessors'
import type { PocketOpeningTreeItemNodeSchema, PocketOpeningTreeNodeSchema } from '../../../schemas/treeNodes'
import { Tree, type TreeNodeRenderProps, type TreeSelectionMode } from '../../common/tree/Tree'
import { EditorPocketOpeningTreeItem } from './EditorPocketOpeningTreeItem'
import { PocketOpeningTreeItem } from './PocketOpeningTreeItem'

type PocketOpeningTreeProps = {
  collection: TreeCollection<PocketOpeningTreeNodeSchema>
  accessor: AssemblyAccessorSchema
  selection: string[]
  onSelectionChange: (selection: string[]) => void
  selectionMode: TreeSelectionMode
  isNodeSelectable?: (node: PocketOpeningTreeNodeSchema) => boolean
  hasDragAndDrop: boolean
  isComputing?: boolean
  renderMenu?: (node: PocketOpeningTreeItemNodeSchema) => ReactNode
  getIconBadge?: (node: PocketOpeningTreeItemNodeSchema) => IconType | undefined
}

export const PocketOpeningTree: FC<PocketOpeningTreeProps> = ({
  collection,
  accessor,
  selection,
  onSelectionChange,
  selectionMode,
  isNodeSelectable,
  hasDragAndDrop,
  isComputing = false,
  renderMenu,
  getIconBadge,
}) => {
  const renderNode = useCallback(
    ({
      node,
      indexPath,
      selectionMode,
      isSelectable,
      onSelect,
    }: TreeNodeRenderProps<PocketOpeningTreeNodeSchema>): ReactNode => {
      switch (node.kind) {
        case 'pocket-opening-tree-root':
          return null
        case 'pocket-opening': {
          const iconBadge = getIconBadge?.(node)
          return hasDragAndDrop ? (
            <EditorPocketOpeningTreeItem
              node={node}
              accessor={accessor}
              iconBadge={iconBadge}
              indexPath={indexPath}
              isComputing={isComputing}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <PocketOpeningTreeItem
              node={node}
              accessor={accessor}
              iconBadge={iconBadge}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
        }
      }
    },
    [accessor, hasDragAndDrop, isComputing, renderMenu, getIconBadge],
  )
  return (
    <Tree<PocketOpeningTreeNodeSchema>
      collection={collection}
      selection={selection}
      onSelectionChange={onSelectionChange}
      selectionMode={selectionMode}
      isNodeSelectable={isNodeSelectable}
      renderNode={renderNode}
    />
  )
}
