import { useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import { Loadable } from '../loadable'
import type { ComputedAssemblyAccessorSchema } from '../schemas/accessors'
import type { ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { narrowers } from '../utils/narrowers'
import { required } from '../utils/required'

type UseComputedAssemblyResult = {
  computedAssembly: ComputedAssemblySchema
  computedAccessor: ComputedAssemblyAccessorSchema
}

export const useComputedAssembly = (): UseComputedAssemblyResult => {
  const { computedSubProject } = useEditorContext()
  const computedAssembly = narrowers.assert.computedAssembly(
    required(Loadable.get(computedSubProject), 'useComputedAssembly requires a computed subproject'),
  )
  const computedAccessor = useMemo<ComputedAssemblyAccessorSchema>(
    () => accessors.computedAssembly(computedAssembly),
    [computedAssembly],
  )
  return { computedAssembly, computedAccessor }
}
