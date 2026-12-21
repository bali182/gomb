import type { EditableSchema } from '../../schemas/editable'
import type { IssuesSchema } from '../../schemas/issues'
import type { ProjectSchema } from '../../schemas/project'

export type CreateProjectWizardData = {
  editableValue: EditableSchema<ProjectSchema>
  issues: IssuesSchema<ProjectSchema>
}
