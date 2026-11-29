import { useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import { Loadable } from '../loadable'
import type { AssemblyAccessorSchema, ComputedAssemblyAccessorSchema } from '../schemas/accessors'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'

type UseOptionalAssemblyResult = {
  assembly: AssemblySchema | undefined
  computedAssembly: ComputedAssemblySchema | undefined
  accessor: AssemblyAccessorSchema | undefined
  computedAccessor: ComputedAssemblyAccessorSchema | undefined
  isComputing: boolean
  editingInputId: string | undefined
  setEditingInputId: (inputId: string | undefined) => void
}

export const useOptionalAssembly = (): UseOptionalAssemblyResult => {
  const { subProject, computedSubProject, isComputing, editingInputId, setEditingInputId } = useEditorContext()
  const assembly = isDefined(subProject) ? narrowers.assert.assembly(subProject) : undefined
  const computed = Loadable.get(computedSubProject)
  const computedAssembly = isDefined(computed) ? narrowers.assert.computedAssembly(computed) : undefined
  const accessor = useMemo<AssemblyAccessorSchema | undefined>(
    () => (isDefined(assembly) ? accessors.assembly(assembly) : undefined),
    [assembly],
  )
  const computedAccessor = useMemo<ComputedAssemblyAccessorSchema | undefined>(
    () => (isDefined(computedAssembly) ? accessors.computedAssembly(computedAssembly) : undefined),
    [computedAssembly],
  )
  return { assembly, computedAssembly, accessor, computedAccessor, isComputing, editingInputId, setEditingInputId }
}
