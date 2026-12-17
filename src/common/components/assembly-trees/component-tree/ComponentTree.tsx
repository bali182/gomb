import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, type FC, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import type { AssemblySchema } from '../../../schemas/subProject'
import type { ComponentTreeNodeSchema } from '../../../schemas/treeNodes'
import { Tree, type TreeNodeRenderProps, type TreeSelectionMode } from '../../common/tree/Tree'
import { ComponentTreeItem } from './ComponentTreeItem'
import { EditorComponentTreeItem } from './EditorComponentTreeItem'
import { EditorHoleTreeItem } from './EditorHoleTreeItem'
import { EditorPocketItemReferenceTreeItem } from './EditorPocketItemReferenceTreeItem'
import { EditorStitchLineTreeItem } from './EditorStitchLineTreeItem'
import { HoleTreeItem } from './HoleTreeItem'
import { PocketItemReferenceTreeItem } from './PocketItemReferenceTreeItem'
import { StitchLineTreeItem } from './StitchLineTreeItem'

export type ComponentTreeProps = {
  collection: TreeCollection<ComponentTreeNodeSchema>
  assembly: AssemblySchema
  selection: string[]
  onSelectionChange: (selection: string[]) => void
  selectionMode: TreeSelectionMode
  isNodeSelectable?: (node: ComponentTreeNodeSchema) => boolean
  expandedNodeIds: string[]
  onExpandedChange: (nodeIds: string[]) => void
  hasDragAndDrop: boolean
  isComputing: boolean
  renderMenu?: (node: ComponentTreeNodeSchema) => ReactNode
  getIconBadge?: (node: ComponentTreeNodeSchema) => IconType | undefined
}

export const ComponentTree: FC<ComponentTreeProps> = ({
  collection,
  assembly,
  selection,
  onSelectionChange,
  selectionMode,
  isNodeSelectable,
  expandedNodeIds,
  onExpandedChange,
  hasDragAndDrop,
  isComputing,
  renderMenu,
  getIconBadge,
}) => {
  const renderNode = useCallback(
    ({
      indexPath,
      node,
      nodeState,
      selectionMode,
      isSelectable,
      onSelect,
    }: TreeNodeRenderProps<ComponentTreeNodeSchema>): ReactNode => {
      switch (node.kind) {
        case 'component-tree-root':
          return null
        case 'component':
          return hasDragAndDrop ? (
            <EditorComponentTreeItem
              node={node}
              assembly={assembly}
              isComputing={isComputing}
              indexPath={indexPath}
              nodeState={nodeState}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <ComponentTreeItem
              node={node}
              assembly={assembly}
              iconBadge={getIconBadge?.(node)}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
        case 'hole':
          return hasDragAndDrop ? (
            <EditorHoleTreeItem
              node={node}
              assembly={assembly}
              isComputing={isComputing}
              indexPath={indexPath}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <HoleTreeItem
              node={node}
              assembly={assembly}
              iconBadge={getIconBadge?.(node)}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
        case 'pocket-item-reference':
          return hasDragAndDrop ? (
            <EditorPocketItemReferenceTreeItem
              node={node}
              assembly={assembly}
              isComputing={isComputing}
              indexPath={indexPath}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <PocketItemReferenceTreeItem
              node={node}
              assembly={assembly}
              iconBadge={getIconBadge?.(node)}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
        case 'stitch-line':
          return hasDragAndDrop ? (
            <EditorStitchLineTreeItem
              node={node}
              assembly={assembly}
              isComputing={isComputing}
              indexPath={indexPath}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <StitchLineTreeItem
              node={node}
              assembly={assembly}
              iconBadge={getIconBadge?.(node)}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
      }
    },
    [hasDragAndDrop, isComputing, renderMenu, getIconBadge, assembly],
  )
  return (
    <Tree<ComponentTreeNodeSchema>
      collection={collection}
      selection={selection}
      onSelectionChange={onSelectionChange}
      selectionMode={selectionMode}
      isNodeSelectable={isNodeSelectable}
      expandedNodeIds={expandedNodeIds}
      onExpandedChange={onExpandedChange}
      renderNode={renderNode}
    />
  )
}
