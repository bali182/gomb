import type { AssemblySchema } from '../../schemas/subProject'
import type { AssemblyTreeNodeSchema } from '../../schemas/treeNodes'
import type { TranslationSchema } from '../../translations/translationSchema'
import { getBindingLabel } from '../binding-editors/bindingFieldUtils'

type GetAssemblyTreeNodeLabelParams = {
  node: AssemblyTreeNodeSchema
  assembly: AssemblySchema
  t: TranslationSchema
}

export const getAssemblyTreeNodeLabel = ({ node, t }: GetAssemblyTreeNodeLabelParams): string => {
  switch (node.kind) {
    case 'component-tree-root':
    case 'pocket-item-tree-root':
    case 'pocket-opening-tree-root':
    case 'binding-tree-root':
      return ''
    case 'component':
      return node.component.name
    case 'hole':
      return node.hole.name
    case 'stitch-line':
      return node.stitchLine.name
    case 'pocket-item':
    case 'pocket-item-reference':
      return node.item.name
    case 'pocket-opening':
      return node.opening.name
    case 'binding':
      return getBindingLabel(node.binding, t)
  }
}
