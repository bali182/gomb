import { useEditorContext } from '../contexts/EditorContext'
import { Loadable } from '../loadable'
import type { ComputedSubProjectSchema, SubProjectSchema } from '../schemas/subProject'

type UseOptionalSubProjectResult = {
  subProject: SubProjectSchema | undefined
  computedSubProject: ComputedSubProjectSchema | undefined
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
}

export const useOptionalSubProject = (): UseOptionalSubProjectResult => {
  const { subProject, computedSubProject, isComputing, editingInputId, setEditingInputId } = useEditorContext()
  return {
    subProject,
    computedSubProject: Loadable.get(computedSubProject),
    isComputing,
    editingInputId,
    setEditingInputId,
  }
}
