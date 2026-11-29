import { useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import { Loadable } from '../loadable'
import type { AssemblyAccessorSchema, ComputedAssemblyAccessorSchema } from '../schemas/accessors'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { narrowers } from '../utils/narrowers'
import { required } from '../utils/required'

type UseAssemblyResult = {
  assembly: AssemblySchema
  computedAssembly: ComputedAssemblySchema
  accessor: AssemblyAccessorSchema
  computedAccessor: ComputedAssemblyAccessorSchema
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
}

export const useAssembly = (): UseAssemblyResult => {
  const { subProject, computedSubProject, isComputing, editingInputId, setEditingInputId } = useEditorContext()
  const assembly = narrowers.assert.assembly(required(subProject, 'useAssembly requires a subproject'))
  const computedAssembly = narrowers.assert.computedAssembly(
    required(Loadable.get(computedSubProject), 'useAssembly requires a computed subproject'),
  )
  const accessor = useMemo<AssemblyAccessorSchema>(() => accessors.assembly(assembly), [assembly])
  const computedAccessor = useMemo<ComputedAssemblyAccessorSchema>(
    () => accessors.computedAssembly(computedAssembly),
    [computedAssembly],
  )
  return { assembly, computedAssembly, accessor, computedAccessor, isComputing, editingInputId, setEditingInputId }
}
