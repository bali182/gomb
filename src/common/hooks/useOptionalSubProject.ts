import { useEditorContext } from '../contexts/EditorContext'
import { Loadable } from '../loadable'
import type { ComputedSubProjectAccessorSchema, SubProjectAccessorSchema } from '../schemas/accessors'
import type { ComputedSubProjectSchema, SubProjectSchema } from '../schemas/subProject'

type UseOptionalSubProjectResult = {
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
  subProject: SubProjectSchema | undefined
  computedSubProject: ComputedSubProjectSchema | undefined
  accessor: SubProjectAccessorSchema | undefined
  computedAccessor: ComputedSubProjectAccessorSchema | undefined
}

export const useOptionalSubProject = (): UseOptionalSubProjectResult => {
  const {
    isComputing,
    editingInputId,
    setEditingInputId,
    computedSubProject,
    subProject,
    subProjectAccessor: accessor,
    computedSubProjectAccessor: computedAccessor,
  } = useEditorContext()

  return {
    isComputing,
    editingInputId,
    setEditingInputId,
    computedSubProject: Loadable.get(computedSubProject),
    subProject,
    accessor,
    computedAccessor,
  }
}
