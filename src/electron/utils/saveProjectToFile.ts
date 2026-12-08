import type { ProjectSchema } from '../../common/schemas/project'
import { electronApi } from '../electronApi'

export const saveProjectToFile = async (filePath: string, project: ProjectSchema): Promise<void> => {
  const response = await electronApi.write({
    contents: JSON.stringify(project, null, 2),
    filePath,
    type: 'write',
  })

  if (response.type === 'error') {
    throw new Error('Unable to save project')
  }
}
