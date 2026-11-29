import { useAtom } from 'jotai'
import { useCallback } from 'react'
import type { RootPanelFaceSchema, RootPanelFaceSideSchema } from '../schemas/components'
import { rootPanelFaceSidesAtom } from '../state/rootPanelFaceSidesAtom'
import { useAssembly } from './useAssembly'
import { useProject } from './useProject'

type UseRootPanelFaceResult = {
  face: RootPanelFaceSchema
  side: RootPanelFaceSideSchema
  setSide: (side: RootPanelFaceSideSchema) => void
}
export const useRootPanelFace = (): UseRootPanelFaceResult => {
  const { project } = useProject()
  const { assembly, accessor } = useAssembly()
  const [sides, setSides] = useAtom(rootPanelFaceSidesAtom)
  const side = sides[project.id]?.[assembly.id] ?? 'front'
  const root = accessor.component.rootPanel()
  const face = accessor.component.rootPanelFace(side === 'front' ? root.frontFaceId : root.backFaceId)
  const setSide = useCallback(
    (nextSide: RootPanelFaceSideSchema): void => {
      setSides((current) => ({ ...current, [project.id]: { ...current[project.id], [assembly.id]: nextSide } }))
    },
    [project.id, assembly.id, setSides],
  )
  return { face, side, setSide }
}
