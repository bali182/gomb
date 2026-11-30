import { useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { narrowers } from '../utils/narrowers'
import { required } from '../utils/required'

type UseAssemblyResult = {
  assembly: AssemblySchema
  accessor: AssemblyAccessorSchema
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
}

export const useAssembly = (): UseAssemblyResult => {
  const { subProject, isComputing, editingInputId, setEditingInputId } = useEditorContext()
  const assembly = narrowers.assert.assembly(required(subProject, 'useAssembly requires a subproject'))
  const accessor = useMemo<AssemblyAccessorSchema>(() => accessors.assembly(assembly), [assembly])
  return { assembly, accessor, isComputing, editingInputId, setEditingInputId }
}
