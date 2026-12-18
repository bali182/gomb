import { useCallback, useMemo, useState } from 'react'
import type { AssemblySelectionSchema } from '../schemas/selection'
import type { SelectionIdSchema } from '../schemas/selectionId'

export const useAssemblySelection = (): AssemblySelectionSchema => {
  const [selected, select] = useState<SelectionIdSchema | undefined>()
  const [hovered, hover] = useState<SelectionIdSchema | undefined>()

  const clearSelection = useCallback((): void => {
    select(undefined)
  }, [])

  const clearHover = useCallback((): void => {
    hover(undefined)
  }, [])

  return useMemo<AssemblySelectionSchema>(
    () => ({ selected, hovered, select, hover, clearSelection, clearHover }),
    [selected, hovered, clearSelection, clearHover],
  )
}
