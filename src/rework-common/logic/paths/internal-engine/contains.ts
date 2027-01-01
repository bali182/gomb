import type { PointSchema } from '../../../schemas/geometry'
import type { FilledPath } from './geometry/FilledPath'

export const containsPaths = (paths: readonly FilledPath[], point: PointSchema): boolean => {
  return paths.some((path) => {
    return path.contains(point)
  })
}
