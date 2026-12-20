import { createContext, useContext } from 'react'
import type { AssemblySelectionSchema } from '../schemas/selection'
import { noop } from '../utils/noop'

export const defaultAssemblySelection: AssemblySelectionSchema = {
  selected: undefined,
  hovered: undefined,
  select: noop,
  hover: noop,
  clearSelection: noop,
  clearHover: noop,
}

export const AssemblySelectionContext = createContext<AssemblySelectionSchema>(defaultAssemblySelection)

export const useAssemblySelectionContext = () => {
  return useContext(AssemblySelectionContext)
}
