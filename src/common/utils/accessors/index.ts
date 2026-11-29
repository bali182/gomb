import type {
  AssemblyAccessorSchema,
  ComputedAssemblyAccessorSchema,
  ComputedProjectAccessorSchema,
  ProjectAccessorSchema,
} from '../../schemas/accessors'
import type { ComputedProjectSchema, ProjectSchema } from '../../schemas/project'
import type { AssemblySchema, ComputedAssemblySchema } from '../../schemas/subProject'
import { isDefined } from '../isDefined'
import { AssemblyAccessor } from './AssemblyAccessor'
import { ComputedAssemblyAccessor } from './ComputedAssemblyAccessor'
import { ComputedProjectAccessor } from './ComputedProjectAccessor'
import { ProjectAccessor } from './ProjectAccessor'

let lastProjectAccessor: ProjectAccessor | undefined

const project = (root: ProjectSchema): ProjectAccessorSchema => {
  if (!isDefined(lastProjectAccessor) || lastProjectAccessor.root !== root) {
    lastProjectAccessor = new ProjectAccessor(root)
  }
  return lastProjectAccessor
}

let lastAssemblyAccessor: AssemblyAccessor | undefined

const assembly = (root: AssemblySchema): AssemblyAccessorSchema => {
  if (!isDefined(lastAssemblyAccessor) || lastAssemblyAccessor.root !== root) {
    lastAssemblyAccessor = new AssemblyAccessor(root)
  }
  return lastAssemblyAccessor
}

let lastComputedProjectAccessor: ComputedProjectAccessor | undefined

const computedProject = (root: ComputedProjectSchema): ComputedProjectAccessorSchema => {
  if (!isDefined(lastComputedProjectAccessor) || lastComputedProjectAccessor.root !== root) {
    lastComputedProjectAccessor = new ComputedProjectAccessor(root)
  }
  return lastComputedProjectAccessor
}

let lastComputedAssemblyAccessor: ComputedAssemblyAccessor | undefined

const computedAssembly = (root: ComputedAssemblySchema): ComputedAssemblyAccessorSchema => {
  if (!isDefined(lastComputedAssemblyAccessor) || lastComputedAssemblyAccessor.root !== root) {
    lastComputedAssemblyAccessor = new ComputedAssemblyAccessor(root)
  }
  return lastComputedAssemblyAccessor
}

export const accessors = { project, assembly, computedProject, computedAssembly }
