import { createContext, useContext } from 'react'
import type { AssemblyTreeDragDataSchema } from '../../schemas/dragData'

export type TreeDragAndDropContextValue = {
  activeDragData: AssemblyTreeDragDataSchema | undefined
}

export const TreeDragAndDropContext = createContext<TreeDragAndDropContextValue>({ activeDragData: undefined })

export const useTreeDragAndDropContext = (): TreeDragAndDropContextValue => useContext(TreeDragAndDropContext)
