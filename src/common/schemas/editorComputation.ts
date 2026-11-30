import type { LoadableSchema } from './loadable'
import type { ProjectSchema } from './project'
import type { StitchLineCommonConfigSchema } from './stitching'
import type { AssemblySchema, ComputedAssemblySchema, ComputedSubProjectSchema, SubProjectSchema } from './subProject'

export type EditorComputationRequestSchema = {
  requestId: number
  subProject: SubProjectSchema
  previousSubProject?: SubProjectSchema
  stitchingSettings: StitchLineCommonConfigSchema
}

export type SubProjectComputationResultSchema = {
  subProject: SubProjectSchema
  computedSubProject: ComputedSubProjectSchema
}

export type EditorComputationResultSchema = {
  requestId: number
  project: ProjectSchema
  computedSubProject: ComputedSubProjectSchema
}

export type EditorComputationCompletedSchema = {
  type: 'completed'
  requestId: number
  result: SubProjectComputationResultSchema
}

export type EditorComputationFailedSchema = {
  type: 'failed'
  requestId: number
  error: string
}

export type EditorComputationResponseSchema = EditorComputationCompletedSchema | EditorComputationFailedSchema

export type EditorComputationStateSchema = {
  requestId: number
  result: LoadableSchema<EditorComputationResultSchema>
}

export type EditorComputationControlSchema = {
  getRequestId: () => number
  waitUntilIdle: () => Promise<EditorComputationResultSchema>
}

export type AssemblyComputationResultSchema = {
  assembly: AssemblySchema
  computedAssembly: ComputedAssemblySchema
}
