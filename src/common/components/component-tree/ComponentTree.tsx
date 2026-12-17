import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, type FC, type ReactNode } from 'react'
import type { AssemblySchema } from '../../schemas/subProject'
import { Tree, type TreeNodeRenderProps, type TreeSelectionMode } from '../common/tree/Tree'
import { ComponentTreeItem } from './ComponentTreeItem'
import { EditorComponentTreeItem } from './EditorComponentTreeItem'
import { EditorHoleTreeItem } from './EditorHoleTreeItem'
import { EditorPocketItemReferenceTreeItem } from './EditorPocketItemReferenceTreeItem'
import { EditorStitchLineTreeItem } from './EditorStitchLineTreeItem'
import { HoleTreeItem } from './HoleTreeItem'
import { PocketItemReferenceTreeItem } from './PocketItemReferenceTreeItem'
import { StitchLineTreeItem } from './StitchLineTreeItem'
import type { ProjectTreeNode } from './types/nodeTypes'

export type ComponentTreeProps = {
  collection: TreeCollection<ProjectTreeNode>
  assembly: AssemblySchema
  selection: string[]
  onSelectionChange: (selection: string[]) => void
  selectionMode: TreeSelectionMode
  isNodeSelectable?: (node: ProjectTreeNode) => boolean
  expandedNodeIds: string[]
  onExpandedChange: (nodeIds: string[]) => void
  hasDragAndDrop: boolean
  isComputing: boolean
  renderMenu?: (node: ProjectTreeNode) => ReactNode
  renderIconBadge?: (node: ProjectTreeNode) => ReactNode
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
  renderIconBadge,
}) => {
  const renderNode = useCallback(
    ({
      indexPath,
      node,
      nodeState,
      selectionMode,
      isSelectable,
      onSelect,
    }: TreeNodeRenderProps<ProjectTreeNode>): ReactNode => {
      switch (node.kind) {
        case 'component':
          return hasDragAndDrop ? (
            <EditorComponentTreeItem
              node={node}
              isComputing={isComputing}
              indexPath={indexPath}
              nodeState={nodeState}
              assembly={assembly}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <ComponentTreeItem
              node={node}
              iconBadge={renderIconBadge?.(node)}
              assembly={assembly}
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
              iconBadge={renderIconBadge?.(node)}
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
              isComputing={isComputing}
              indexPath={indexPath}
              assembly={assembly}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          ) : (
            <PocketItemReferenceTreeItem
              node={node}
              iconBadge={renderIconBadge?.(node)}
              assembly={assembly}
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
              iconBadge={renderIconBadge?.(node)}
              selectionMode={selectionMode}
              isSelectable={isSelectable}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
      }
    },
    [hasDragAndDrop, isComputing, renderMenu, renderIconBadge, assembly],
  )
  return (
    <Tree<ProjectTreeNode>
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
