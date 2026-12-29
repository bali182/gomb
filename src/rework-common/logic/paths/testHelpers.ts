import BigNumber from 'bignumber.js'

import type { PointSchema } from '../../schemas/geometry'
import type { ArcPathSegmentSchema } from '../../schemas/pathSegments'
import { d } from '../../testData'

export const arcPathSegmentFromPoints = (
  start: PointSchema,
  end: PointSchema,
  center: PointSchema,
  radius: BigNumber.Value,
  sweepAngle: number,
): ArcPathSegmentSchema => {
  return d.arcPathSegment({
    start,
    end,
    radius: new BigNumber(radius),
    reversed: sweepAngle < 0,
    center,
    startAngle: Math.atan2(start.y.minus(center.y).toNumber(), start.x.minus(center.x).toNumber()),
    sweepAngle,
  })
}
