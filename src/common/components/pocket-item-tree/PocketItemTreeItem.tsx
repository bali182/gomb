import { Icon, TreeView } from '@chakra-ui/react'
import { useCallback, type FC, type KeyboardEvent, type MouseEvent } from 'react'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import { getModelIconByType } from '../../utils/getModelIcon'
import { PocketItemActionsMenu } from '../action-menus/PocketItemActionsMenu'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'

type PocketItemTreeItemProps = {
  item: PocketItemSchema
  onSelect: () => void
  onDelete: (itemId: string) => void
}

export const PocketItemTreeItem: FC<PocketItemTreeItemProps> = ({ item, onSelect, onDelete }) => {
  const PocketItemIcon = getModelIconByType(item.type)
  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      event.stopPropagation()
      onSelect()
    },
    [onSelect],
  )
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>): void => {
      // Route Enter and Space through onSelect only when the row itself has focus.
      if (event.target === event.currentTarget && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault()
        event.stopPropagation()
        onSelect()
      }
    },
    [onSelect],
  )

  return (
    <TreeView.Item data-pocket-item-id={item.id} h="9" py="0" onClick={handleClick} onKeyDown={handleKeyDown}>
      <TreeItemVisual
        icon={<Icon as={PocketItemIcon} size="sm" />}
        isPositioned={false}
        leading={null}
        label={
          <TreeView.ItemText asChild>
            <TreeItemLabel>{item.name}</TreeItemLabel>
          </TreeView.ItemText>
        }
        trailing={<PocketItemActionsMenu itemId={item.id} onDelete={onDelete} />}
      />
    </TreeView.Item>
  )
}
