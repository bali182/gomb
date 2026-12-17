import { createTreeCollection, type TreeCollection } from '@chakra-ui/react'
import { useMemo } from 'react'
import { useTranslation } from '../../../../hooks/useTranslation'
import type { AssemblySchema } from '../../../../schemas/subProject'
import type { BindingTreeNodeSchema } from '../../../../schemas/treeNodes'
import { BindingTreeNodeFactory } from '../../../../utils/factory/BindingTreeNodeFactory'
import { getAssemblyTreeNodeLabel } from '../../getAssemblyTreeNodeLabel'

export const useBindingTreeCollection = (assembly: AssemblySchema): TreeCollection<BindingTreeNodeSchema> => {
  const { t } = useTranslation()
  return useMemo<TreeCollection<BindingTreeNodeSchema>>(
    () =>
      createTreeCollection<BindingTreeNodeSchema>({
        rootNode: new BindingTreeNodeFactory(assembly).root(),
        nodeToChildren: (node) => (node.kind === 'binding-tree-root' ? node.children : []),
        nodeToChildrenCount: (node) => (node.kind === 'binding-tree-root' ? node.children.length : undefined),
        nodeToString: (node) => getAssemblyTreeNodeLabel({ node, assembly, t }),
        nodeToValue: (node) => node.id,
      }),
    [assembly, t],
  )
}
