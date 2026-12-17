import { createTreeCollection, type TreeCollection } from '@chakra-ui/react'
import { useMemo } from 'react'
import { useTranslation } from '../../../../hooks/useTranslation'
import type { AssemblySchema } from '../../../../schemas/subProject'
import type { ComponentTreeConfigSchema } from '../../../../schemas/treeNodeFactory'
import type { ComponentTreeNodeSchema } from '../../../../schemas/treeNodes'
import { ComponentTreeNodeFactory } from '../../../../utils/factory/ComponentTreeNodeFactory'
import { getAssemblyTreeNodeLabel } from '../../getAssemblyTreeNodeLabel'

export const useComponentTreeCollection = (
  assembly: AssemblySchema,
  { showHoles = true, showStitchLines = true, showPocketItems = false }: Partial<ComponentTreeConfigSchema> = {},
): TreeCollection<ComponentTreeNodeSchema> => {
  const { t } = useTranslation()
  return useMemo<TreeCollection<ComponentTreeNodeSchema>>(() => {
    return createTreeCollection<ComponentTreeNodeSchema>({
      nodeToChildren: (node) => node.children,
      nodeToChildrenCount: (node) =>
        node.kind === 'stitch-line' || node.kind === 'pocket-item-reference' ? undefined : node.children.length,
      nodeToString: (node) => getAssemblyTreeNodeLabel({ node, assembly, t }),
      nodeToValue: (node) => node.id,
      rootNode: new ComponentTreeNodeFactory(assembly, { showHoles, showStitchLines, showPocketItems }).root(),
    })
  }, [showHoles, showStitchLines, showPocketItems, assembly, t])
}
