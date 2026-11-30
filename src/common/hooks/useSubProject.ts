import type { ComputedSubProjectSchema, SubProjectSchema } from '../schemas/subProject'
import { required } from '../utils/required'
import { useOptionalSubProject } from './useOptionalSubProject'

type UseSubProjectResult = {
  subProject: SubProjectSchema
  computedSubProject: ComputedSubProjectSchema
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
}

export const useSubProject = (): UseSubProjectResult => {
  const { subProject, computedSubProject, isComputing, editingInputId, setEditingInputId } = useOptionalSubProject()
  return {
    subProject: required(subProject, 'useSubProject requires a valid subproject route'),
    computedSubProject: required(computedSubProject, 'useSubProject requires a computed subproject'),
    isComputing,
    editingInputId,
    setEditingInputId,
  }
}
