import type { TreeCollection } from '@chakra-ui/react'
import { useAtom } from 'jotai'
import { createContext, useCallback, useContext, useMemo, type FC, type ReactNode, type SetStateAction } from 'react'
import { uniqueExpandedIds } from '../components/assembly-trees/component-tree/utils/getNextExpandedNodeIds'
import { useComponentTreeCollection } from '../components/assembly-trees/component-tree/utils/useComponentTreeCollection'
import { useAssembly } from '../hooks/useAssembly'
import type { ComponentTreeNodeSchema } from '../schemas/treeNodes'
import { assemblyTreeExpandedNodeIdsAtom } from '../state/assemblyTreeExpandedNodeIdsAtom'
import { treeNodeIdFactory } from '../utils/factory/treeIdFactory'
import { isDefined } from '../utils/isDefined'

type AssemblyTreeContextValue = {
  collection: TreeCollection<ComponentTreeNodeSchema>
  expandedNodeIds: string[]
  setExpandedNodeIds: (update: SetStateAction<string[]>) => void
  setOpen: (nodeId: string, open: boolean) => void
  expand: (nodeId: string) => void
  collapse: (nodeId: string) => void
  toggle: (nodeId: string) => void
}

type AssemblyTreeProviderProps = {
  children: ReactNode
}

const AssemblyTreeContext = createContext<AssemblyTreeContextValue | undefined>(undefined)

export const AssemblyTreeProvider: FC<AssemblyTreeProviderProps> = ({ children }) => {
  const { assembly, accessor } = useAssembly()
  const collection = useComponentTreeCollection(assembly, {
    showHoles: true,
    showStitchLines: true,
    showPocketItems: true,
  })
  const [expandedNodeIdsByAssemblyId, setExpandedNodeIdsByAssemblyId] = useAtom(assemblyTreeExpandedNodeIdsAtom)
  const defaultExpandedNodeIds = useMemo<string[]>(
    () => [treeNodeIdFactory.components.component(accessor.component.rootPanel())],
    [accessor],
  )
  const openNodeIds = expandedNodeIdsByAssemblyId[assembly.id] ?? defaultExpandedNodeIds

  const setExpandedNodeIds = useCallback(
    (update: SetStateAction<string[]>): void => {
      setExpandedNodeIdsByAssemblyId((current: Record<string, string[]>): Record<string, string[]> => {
        const currentNodeIds = current[assembly.id] ?? defaultExpandedNodeIds
        const nextNodeIds = typeof update === 'function' ? update(currentNodeIds) : update
        return nextNodeIds === currentNodeIds ? current : { ...current, [assembly.id]: nextNodeIds }
      })
    },
    [assembly.id, defaultExpandedNodeIds, setExpandedNodeIdsByAssemblyId],
  )

  const expandedNodeIds = useMemo<string[]>(
    (): string[] => openNodeIds.filter((id: string): boolean => (collection.findNode(id)?.children.length ?? 0) > 0),
    [collection, openNodeIds],
  )

  const setOpen = useCallback(
    (nodeId: string, open: boolean): void => {
      setExpandedNodeIds((current: string[]): string[] => getOpenNodeIds(collection, current, nodeId, open))
    },
    [collection, setExpandedNodeIds],
  )

  const expand = useCallback(
    (nodeId: string): void => {
      setOpen(nodeId, true)
    },
    [setOpen],
  )

  const collapse = useCallback(
    (nodeId: string): void => {
      setOpen(nodeId, false)
    },
    [setOpen],
  )

  const toggle = useCallback(
    (nodeId: string): void => {
      setExpandedNodeIds((current: string[]): string[] =>
        getOpenNodeIds(collection, current, nodeId, !current.includes(nodeId)),
      )
    },
    [collection, setExpandedNodeIds],
  )

  const value = useMemo<AssemblyTreeContextValue>(
    (): AssemblyTreeContextValue => ({
      collection,
      expandedNodeIds,
      setExpandedNodeIds,
      setOpen,
      expand,
      collapse,
      toggle,
    }),
    [collection, expandedNodeIds, setExpandedNodeIds, setOpen, expand, collapse, toggle],
  )

  return <AssemblyTreeContext.Provider value={value}>{children}</AssemblyTreeContext.Provider>
}

export const useAssemblyTree = (): AssemblyTreeContextValue => {
  const context = useContext(AssemblyTreeContext)
  if (!isDefined(context)) {
    throw new Error('useAssemblyTree must be used within AssemblyTreeProvider')
  }
  return context
}

const getOpenNodeIds = (
  collection: TreeCollection<ComponentTreeNodeSchema>,
  expandedNodeIds: string[],
  nodeId: string,
  open: boolean,
): string[] => {
  if (!open) {
    return expandedNodeIds.filter((id: string): boolean => id !== nodeId)
  }
  const parentIds = collection.getParentNodes(nodeId).map((node: ComponentTreeNodeSchema): string => node.id)
  return uniqueExpandedIds(expandedNodeIds, [...parentIds, nodeId])
}
