import { useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'

type UseOptionalAssemblyResult = {
  assembly: AssemblySchema | undefined
  accessor: AssemblyAccessorSchema | undefined
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
}

export const useOptionalAssembly = (): UseOptionalAssemblyResult => {
  const { subProject, isComputing, editingInputId, setEditingInputId } = useEditorContext()
  const assembly = isDefined(subProject) ? narrowers.assert.assembly(subProject) : undefined
  const accessor = useMemo<AssemblyAccessorSchema | undefined>(
    () => (isDefined(assembly) ? accessors.assembly(assembly) : undefined),
    [assembly],
  )
  return { assembly, accessor, isComputing, editingInputId, setEditingInputId }
}
