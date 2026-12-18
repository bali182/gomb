import { SelectionIdSchema } from './selectionId'

export type AssemblySelectionSchema = {
  selected: SelectionIdSchema | undefined
  hovered: SelectionIdSchema | undefined

  select: (selection: SelectionIdSchema) => void
  hover: (selection: SelectionIdSchema) => void

  clearSelection: () => void
  clearHover: () => void
}
