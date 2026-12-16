import { Icon, createTreeCollection, type TreeCollection } from '@chakra-ui/react'
import { useCallback, useMemo, type FC, type ReactNode } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useTranslation } from '../../hooks/useTranslation'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { getModelIconByType } from '../../utils/getModelIcon'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { CommonEmptyState } from '../common/CommonEmptyState'
import { Tree, type TreeNodeRenderProps } from '../common/tree/Tree'
import { PocketItemTreeItem } from './PocketItemTreeItem'

type PocketItemTreeRootNode = {
  kind: 'root'
  id: string
  children: PocketItemTreeItemNode[]
}

type PocketItemTreeItemNode = {
  kind: 'pocket-item'
  id: string
  item: PocketItemSchema
}

type PocketItemTreeNode = PocketItemTreeRootNode | PocketItemTreeItemNode

export const EditorPocketItemTree: FC = () => {
  const { accessor } = useAssembly()
  const { selection } = useDrawAreaContext()
  const { t } = useTranslation()
  const pocketItems = accessor.pocketItem.pocketItems()
  const collection = useMemo<TreeCollection<PocketItemTreeNode>>(
    () =>
      createTreeCollection<PocketItemTreeNode>({
        rootNode: {
          kind: 'root',
          id: 'pocket-item-tree-root',
          children: pocketItems.map((item): PocketItemTreeItemNode => ({ kind: 'pocket-item', id: item.id, item })),
        },
        nodeToChildren: (node): PocketItemTreeItemNode[] => (node.kind === 'root' ? node.children : []),
        nodeToString: (node): string => (node.kind === 'root' ? '' : node.item.name),
        nodeToValue: (node): string => node.id,
      }),
    [pocketItems],
  )
  const selectedNodeIds = useMemo<string[]>(() => {
    if (isDefined(selection.selected) && narrowers.is.pocketItem(selection.selected)) {
      return [selection.selected.id]
    }
    return []
  }, [selection.selected])

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const id = nodeIds[0]
      const item = isDefined(id) ? accessor.optional.pocketItem.byId(id) : undefined
      if (isDefined(item)) {
        selection.select(item)
      }
    },
    [accessor, selection],
  )

  const handleDelete = useCallback(
    (id: string): void => {
      const { selected } = selection
      if (isDefined(selected) && narrowers.is.pocketItem(selected) && selected.id === id) {
        selection.clearSelection()
      }
    },
    [selection],
  )

  const renderNode = useCallback(
    ({ node, onSelect }: TreeNodeRenderProps<PocketItemTreeNode>): ReactNode => {
      if (node.kind === 'root') {
        return null
      }
      return <PocketItemTreeItem item={node.item} onSelect={onSelect} onDelete={handleDelete} />
    },
    [handleDelete],
  )

  if (pocketItems.length === 0) {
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
