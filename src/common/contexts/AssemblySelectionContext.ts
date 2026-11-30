import { createContext, useContext } from 'react'
import type { AssemblyItemSchema } from '../schemas/subProject'
import { noop } from '../utils/noop'
import { produce } from '../utils/produce'

export type AssemblySelectionContextValue = {
  selected: AssemblyItemSchema | undefined
  hovered: AssemblyItemSchema | undefined

  select: (selection: AssemblyItemSchema) => void
  hover: (selection: AssemblyItemSchema) => void

  clearSelection: () => void
  clearHover: () => void

  isSelected: (model: AssemblyItemSchema) => boolean
  isHovered: (model: AssemblyItemSchema) => boolean
}

export const defaultAssemblySelection: AssemblySelectionContextValue = {
  selected: undefined,
  hovered: undefined,
  select: noop,
  hover: noop,
  clearSelection: noop,
  clearHover: noop,
  isSelected: produce(false),
  isHovered: produce(false),
}

export const AssemblySelectionContext = createContext<AssemblySelectionContextValue>(defaultAssemblySelection)

export const useAssemblySelectionContext = () => {
  return useContext(AssemblySelectionContext)
}
