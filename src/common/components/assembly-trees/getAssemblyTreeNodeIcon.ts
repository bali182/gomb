import type { IconType } from 'react-icons'
import type { AssemblyTreeNodeSchema } from '../../schemas/treeNodes'
import { getModelIcon, type GetModelIconParams } from '../../utils/getModelIcon'

export const getAssemblyTreeNodeIcon = (node: AssemblyTreeNodeSchema, params: GetModelIconParams): IconType => {
  switch (node.kind) {
    case 'component-tree-root':
    case 'pocket-item-tree-root':
    case 'pocket-opening-tree-root':
    case 'binding-tree-root': {
      throw new Error('No icon for virtual tree roots!')
    }
    case 'component':
      return getModelIcon(node.component, params)
    case 'hole':
      return getModelIcon(node.hole, params)
    case 'stitch-line':
      return getModelIcon(node.stitchLine, params)
    case 'pocket-item':
    case 'pocket-item-reference':
      return getModelIcon(node.item, params)
    case 'pocket-opening':
      return getModelIcon(node.opening, params)
    case 'binding':
      return getModelIcon(node.binding, params)
  }
}
