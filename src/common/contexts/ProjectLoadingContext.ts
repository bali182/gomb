import { createContext, useContext } from 'react'
import type { ProjectReferenceSchema } from '../schemas/project'
import { isDefined } from '../utils/isDefined'

export type ConfirmProjectMigrationRequest = {
  type: 'confirm-migration'
  project: ProjectReferenceSchema
  resolve: (confirmed: boolean) => void
}

export type RejectNewerProjectRequest = {
  type: 'reject-newer-version'
  project: ProjectReferenceSchema
  resolve: () => void
}

export type ProjectLoadingDialogRequest = ConfirmProjectMigrationRequest | RejectNewerProjectRequest

export type ProjectLoadingContextValue = {
  confirmMigration: (project: ProjectReferenceSchema) => Promise<boolean>
  rejectNewerVersion: (project: ProjectReferenceSchema) => Promise<void>
}

export const ProjectLoadingContext = createContext<ProjectLoadingContextValue | undefined>(undefined)

export const useProjectLoadingContext = (): ProjectLoadingContextValue => {
  const context = useContext(ProjectLoadingContext)
  if (!isDefined(context)) {
    throw new Error('ProjectLoadingContext is unavailable')
  }
  return context
}
