import type { CreateProjectWizardData } from '../../../common/components/create-project/types'
import type { IssueSchema } from '../../../common/schemas/issues'
import type { LoadableSchema } from '../../../common/schemas/loadable'

export type ElectronCreateProjectWizardData = CreateProjectWizardData & {
  filePath: LoadableSchema<string, IssueSchema>
}
