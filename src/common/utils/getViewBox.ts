import type { RectSchema } from '../schemas/geometry'

export const getViewBox = ({ x, y, width, height }: RectSchema): string =>
  `${x.toString()} ${y.toString()} ${width.toString()} ${height.toString()}`
