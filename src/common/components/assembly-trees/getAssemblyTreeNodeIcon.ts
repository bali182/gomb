import type { IconType } from 'react-icons'
import type { AssemblySchema } from '../../schemas/subProject'
import type { AssemblyTreeNodeSchema } from '../../schemas/treeNodes'
import { getModelIcon } from '../../utils/getModelIcon'

type GetAssemblyTreeNodeIconParams = {
  node: AssemblyTreeNodeSchema
  assembly: AssemblySchema
}

export const getAssemblyTreeNodeIcon = ({ node, assembly }: GetAssemblyTreeNodeIconParams): IconType => {
  switch (node.kind) {
    case 'component-tree-root':
    case 'pocket-item-tree-root':
    case 'pocket-opening-tree-root':
    case 'binding-tree-root': {
      throw new Error('No icon for virtual tree roots!')
    }
    case 'component':
      return getModelIcon(node.component, assembly)
    case 'hole':
      return getModelIcon(node.hole, assembly)
    case 'stitch-line':
      return getModelIcon(node.stitchLine, assembly)
    case 'pocket-item':
    case 'pocket-item-reference':
      return getModelIcon(node.item, assembly)
    case 'pocket-opening':
      return getModelIcon(node.opening, assembly)
    case 'binding':
      return getModelIcon(node.binding, assembly)
  }
}
