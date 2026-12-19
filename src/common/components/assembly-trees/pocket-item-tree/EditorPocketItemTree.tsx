import { Icon } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type ReactNode } from 'react'
import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { useAssembly } from '../../../hooks/useAssembly'
import { useTranslation } from '../../../hooks/useTranslation'
import type { PocketItemTreeNodeSchema } from '../../../schemas/treeNodes'
import { getModelIconByType } from '../../../utils/getModelIconByType'
import { isDefined } from '../../../utils/isDefined'
import { selection as selectionIds } from '../../../utils/selection/selection'
import { CommonEmptyState } from '../../common/CommonEmptyState'
import { Tree, type TreeNodeRenderProps } from '../../common/tree/Tree'
import { PocketItemTreeItem } from './PocketItemTreeItem'
import { usePocketItemTreeCollection } from './utils/usePocketItemTreeCollection'

export const EditorPocketItemTree: FC = () => {
  const { assembly, accessor, isComputing } = useAssembly()
  const { selection } = useDrawAreaContext()
  const { t } = useTranslation()
  const collection = usePocketItemTreeCollection(assembly)
  const selectedNodeIds = useMemo<string[]>(() => {
    if (isDefined(selection.selected) && selectionIds.is.pocketItem(selection.selected)) {
      return [selection.selected]
    }
    return []
  }, [selection.selected])

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const id = nodeIds[0]
      const node = isDefined(id) ? collection.findNode(id) : undefined
      if (isDefined(node) && node.kind === 'pocket-item') {
        selection.select(node.id)
      }
    },
    [collection, selection],
  )

  const handleDelete = useCallback(
    (id: string): void => {
      const { selected } = selection
      if (isDefined(selected) && selectionIds.matches.pocketItem(selected, id)) {
        selection.clearSelection()
      }
    },
    [selection],
  )

  const renderNode = useCallback(
    ({ node, indexPath, onSelect }: TreeNodeRenderProps<PocketItemTreeNodeSchema>): ReactNode => {
      if (node.kind === 'pocket-item-tree-root') {
        return null
      }
      return (
        <PocketItemTreeItem
          node={node}
          accessor={accessor}
          isComputing={isComputing}
          indexPath={indexPath}
          onSelect={onSelect}
          onDelete={handleDelete}
        />
      )
    },
    [accessor, handleDelete, isComputing],
  )

  if (collection.getNodeChildren(collection.rootNode).length === 0) {
    const PocketItemIcon = getModelIconByType('pocket-item')
    return (
      <CommonEmptyState
        size="sm"
        icon={<Icon as={PocketItemIcon} />}
        title={t.project.tree.noPocketItems.title}
        description={t.project.tree.noPocketItems.description}
      />
    )
  }

  return (
    <Tree
      collection={collection}
      selection={selectedNodeIds}
      selectionMode="single"
      onSelectionChange={handleSelectionChange}
      renderNode={renderNode}
    />
  )
}
