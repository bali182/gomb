import type { TreeCollection } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type ReactNode } from 'react'
import { AssemblySelectionContext } from '../../../contexts/AssemblySelectionContext'
import type { AssemblyAccessorSchema } from '../../../schemas/accessors'
import type { AssemblySelectionSchema } from '../../../schemas/selection'
import type { BindingTreeItemNodeSchema, BindingTreeNodeSchema } from '../../../schemas/treeNodes'
import { isDefined } from '../../../utils/isDefined'
import { selection as selectionIds } from '../../../utils/selection/selection'
import { Tree, type TreeNodeRenderProps } from '../../common/tree/Tree'
import { BindingTreeItem } from './BindingTreeItem'

type BindingTreeProps = {
  collection: TreeCollection<BindingTreeNodeSchema>
  accessor: AssemblyAccessorSchema
  selection: AssemblySelectionSchema
  renderMenu: (node: BindingTreeItemNodeSchema) => ReactNode
}
export const BindingTree: FC<BindingTreeProps> = ({ collection, accessor, selection, renderMenu }) => {
  const selectedValue = useMemo<string[]>(
    () => (isDefined(selection.selected) && selectionIds.is.binding(selection.selected) ? [selection.selected] : []),
    [selection.selected],
  )

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const nodeId = nodeIds[0]
      const node = isDefined(nodeId) ? collection.findNode(nodeId) : undefined
      if (isDefined(node) && node.kind === 'binding') {
        selection.select(node.id)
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
              accessor={accessor}
              onSelect={onSelect}
              renderMenu={renderMenu}
            />
          )
      }
    },
    [accessor, renderMenu],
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
