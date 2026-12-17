import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type ReactNode } from 'react'
import {
  AssemblySelectionContext,
  type AssemblySelectionContextValue,
} from '../../../contexts/AssemblySelectionContext'
import type { AssemblySchema } from '../../../schemas/subProject'
import type { BindingTreeItemNodeSchema, BindingTreeNodeSchema } from '../../../schemas/treeNodes'
import { treeNodeIdFactory } from '../../../utils/factory/treeIdFactory'
import { isDefined } from '../../../utils/isDefined'
import { narrowers } from '../../../utils/narrowers'
import { Tree, type TreeNodeRenderProps } from '../../common/tree/Tree'
import { BindingTreeItem } from './BindingTreeItem'

type BindingTreeProps = {
  collection: TreeCollection<BindingTreeNodeSchema>
  assembly: AssemblySchema
  selection: AssemblySelectionContextValue
  renderMenu: (node: BindingTreeItemNodeSchema) => ReactNode
}
export const BindingTree: FC<BindingTreeProps> = ({ collection, assembly, selection, renderMenu }) => {
  const selectedValue = useMemo<string[]>(
    () =>
      isDefined(selection.selected) && narrowers.is.binding(selection.selected)
        ? [treeNodeIdFactory.bindings.binding(selection.selected.id)]
        : [],
    [selection.selected],
  )

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const nodeId = nodeIds[0]
      const node = isDefined(nodeId) ? collection.findNode(nodeId) : undefined
      if (isDefined(node) && node.kind === 'binding') {
        selection.select(node.binding)
      }
    },
    [collection, selection],
  )

  const renderNode = useCallback(
    ({ node, onSelect }: TreeNodeRenderProps<BindingTreeNodeSchema>): ReactNode => {
      switch (node.kind) {
        case 'binding-tree-root':
          return null
        case 'binding':
          return (
            <BindingTreeItem
              key={node.id}
              node={node}
              assembly={assembly}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
      }
    },
    [assembly, renderMenu],
  )

  return (
    <AssemblySelectionContext.Provider value={selection}>
      <Tree<BindingTreeNodeSchema>
        collection={collection}
        selection={selectedValue}
        selectionMode="single"
        onSelectionChange={handleSelectionChange}
        renderNode={renderNode}
      />
    </AssemblySelectionContext.Provider>
  )
}
