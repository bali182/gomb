import type { AssemblyAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { isDefined } from '../isDefined'
import { AssemblyAccessor } from './AssemblyAccessor'

let lastAssemblyAccessor: AssemblyAccessor | undefined

const assembly = (root: AssemblySchema): AssemblyAccessorSchema => {
  if (!isDefined(lastAssemblyAccessor) || lastAssemblyAccessor.root !== root) {
    lastAssemblyAccessor = new AssemblyAccessor(root)
  }
  return lastAssemblyAccessor
}

export const accessors = { assembly }
