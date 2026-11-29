import type { SubProjectSchema } from './subProject'

export type SubProjectHistorySchema = {
  undo: SubProjectSchema[]
  redo: SubProjectSchema[]
}

export type SubProjectHistoryDirectionSchema = 'undo' | 'redo'

export type ActiveSubProjectHistoryThrottleSchema = {
  key: string
  lastSnapshotAt: number
}

export type SubProjectHistoryStateSchema = {
  histories: Map<string, SubProjectHistorySchema>
  activeThrottle: ActiveSubProjectHistoryThrottleSchema | undefined
}
