import BigNumber from 'bignumber.js'

import type { PointSchema } from '../schemas/geometry'

export const ZERO = new BigNumber(0)
export const ONE = new BigNumber(1)
export const TWO = new BigNumber(2)
export const ORIGIN: PointSchema = { x: ZERO, y: ZERO }

export const POSITION_EPSILON = 1e-8
export const AREA_EPSILON = POSITION_EPSILON * POSITION_EPSILON

export const QUARTER_TURN = Math.PI / 2
export const HALF_TURN = Math.PI
export const FULL_TURN = Math.PI * 2
