import { PointSchema } from '../schemas/geometry'

export const points = {
  equals: (first: PointSchema, second: PointSchema): boolean => {
    return first.x.isEqualTo(second.x) && first.y.isEqualTo(second.y)
  },
}
