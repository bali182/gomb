import { useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import { Loadable } from '../loadable'
import type { ComputedAssemblyAccessorSchema } from '../schemas/accessors'
import type { ComputedAssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'

type UseOptionalComputedAssemblyResult = {
  computedAssembly: ComputedAssemblySchema | undefined
  computedAccessor: ComputedAssemblyAccessorSchema | undefined
}

export const useOptionalComputedAssembly = (): UseOptionalComputedAssemblyResult => {
  const { computedSubProject } = useEditorContext()
  const computed = Loadable.get(computedSubProject)
  const computedAssembly = isDefined(computed) ? narrowers.assert.computedAssembly(computed) : undefined
  const computedAccessor = useMemo<ComputedAssemblyAccessorSchema | undefined>(
    () => (isDefined(computedAssembly) ? accessors.computedAssembly(computedAssembly) : undefined),
    [computedAssembly],
  )
  return { computedAssembly, computedAccessor }
}
