import { TreeView } from '@chakra-ui/react'
import { useCallback, type FC, type MouseEvent, type ReactNode } from 'react'
import { useAssemblySelectionContext } from '../../../contexts/AssemblySelectionContext'
import { useTranslation } from '../../../hooks/useTranslation'
import type { AssemblySchema } from '../../../schemas/subProject'
import type { BindingTreeItemNodeSchema } from '../../../schemas/treeNodes'
import { TreeItemLabel, TreeItemVisual } from '../../common/tree/TreeItemVisual'
import { getAssemblyTreeNodeIcon } from '../getAssemblyTreeNodeIcon'
import { getAssemblyTreeNodeLabel } from '../getAssemblyTreeNodeLabel'
import { TreeNodeIcon } from '../TreeNodeIcon'

type BindingTreeItemProps = {
  node: BindingTreeItemNodeSchema
  assembly: AssemblySchema
  onSelect: () => void
  renderMenu: (node: BindingTreeItemNodeSchema) => ReactNode
}
export const BindingTreeItem: FC<BindingTreeItemProps> = ({ node, assembly, onSelect, renderMenu }) => {
  const { t } = useTranslation()
  const label = getAssemblyTreeNodeLabel({ node, assembly, t })
  const selection = useAssemblySelectionContext()
  const handlePointerEnter = useCallback((): void => selection.hover(node.binding), [node.binding, selection])
  const handlePointerLeave = useCallback((): void => selection.clearHover(), [selection])
  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      event.stopPropagation()
      onSelect()
    },
    [onSelect],
  )
  return (
    <TreeView.Item
      data-binding-id={node.binding.id}
      h="9"
      py="0"
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <TreeItemVisual
        icon={<TreeNodeIcon icon={getAssemblyTreeNodeIcon({ node, assembly })} />}
        isPositioned={false}
        leading={null}
        label={
          <TreeView.ItemText asChild>
            <TreeItemLabel>{label}</TreeItemLabel>
          </TreeView.ItemText>
        }
        trailing={renderMenu(node)}
      />
    </TreeView.Item>
  )
}
