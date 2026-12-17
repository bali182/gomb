import { Box, Icon, IconButton, type SystemStyleObject } from '@chakra-ui/react'
import type { FC } from 'react'
import { PiCaretRight, PiDotsSixVertical } from 'react-icons/pi'
import type { AssemblySchema } from '../../schemas/subProject'
import { getModelIconByType } from '../../utils/getModelIcon'
import { TreeItemLabel, TreeItemVisual } from '../common/tree/TreeItemVisual'
import { PocketOpeningIcon } from '../pocket-opening-editors/PocketOpeningIcon'
import type { TreeDragData } from './types/dragDataTypes'
import { getProjectTreeNodeIcon } from './utils/getProjectTreeNodeIcon'
import { getProjectTreeNodeLabel } from './utils/getProjectTreeNodeLabel'

type TreeDragPreviewProps = {
  dragData: TreeDragData
  assembly: AssemblySchema
}

const previewStyles: SystemStyleObject = {
  alignItems: 'center',
  bg: 'bg.info/90',
  display: 'flex',
  height: '9',
  minWidth: '0',
  pointerEvents: 'none',
  px: '3',
  rounded: 'l2',
  textStyle: 'sm',
  userSelect: 'none',
}

export const TreeDragPreview: FC<TreeDragPreviewProps> = ({ dragData, assembly }) => {
  const { node } = dragData
  return (
    <Box aria-hidden="true" css={previewStyles}>
      {dragData.indexPath.slice(1).map((_index: number, depth: number) => (
        <Box key={depth} flexShrink="0" width="6" />
      ))}
      <TreeItemVisual
        icon={<TreeDragPreviewIcon dragData={dragData} assembly={assembly} />}
        isPositioned={false}
        trigger={
          node.kind === 'component' || node.kind === 'hole' ? (
            <Icon as={PiCaretRight} size="sm" opacity={node.children.length > 0 ? undefined : 0.4} />
          ) : undefined
        }
        label={
          <TreeItemLabel>
            {node.kind === 'pocket-opening'
              ? node.opening.name
              : node.kind === 'pocket-item'
                ? node.item.name
                : getProjectTreeNodeLabel(node)}
          </TreeItemLabel>
        }
        leading={
          <IconButton pointerEvents="none" size="2xs" variant="ghost" _hover={{ bg: 'transparent' }}>
            <Icon as={PiDotsSixVertical} size="sm" />
          </IconButton>
        }
        trailing={null}
      />
    </Box>
  )
}

const TreeDragPreviewIcon: FC<TreeDragPreviewProps> = ({ dragData, assembly }) => {
  const { node } = dragData
  if (node.kind === 'pocket-opening') {
    return <PocketOpeningIcon type={node.opening.type} isDefault={assembly.defaultPocketOpening === node.opening.id} />
  }

  const ModelIcon =
    node.kind === 'pocket-item' ? getModelIconByType(node.item.type) : getProjectTreeNodeIcon(node, assembly)
  return <Icon as={ModelIcon} size="sm" />
}
