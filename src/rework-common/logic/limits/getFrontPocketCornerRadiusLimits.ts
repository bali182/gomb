import { ZERO } from '../../constants/layout'
import type { PocketOrientationSchema } from '../../schemas/common'
import type { CornerRadiusSchema } from '../../schemas/geometry'
import type { CornerRadiusLimitsSchema } from '../../schemas/limits'
import type { NumericFieldLimitsSchema } from '../../schemas/limitsCommon'
import { isDefined } from '../../utils/isDefined'
import { getCornerRadiusLimits, type GetCornerRadiusLimitsParams } from './getCornerRadiusLimits'

export type GetFrontPocketCornerRadiusLimitsParams = GetCornerRadiusLimitsParams & {
  pocketOrientation: PocketOrientationSchema
}

/** Opening-side radii are ignored, including when calculating limits for the closed side. */
export const getFrontPocketCornerRadiusLimits = ({
  pocketOrientation,
  cornerRadius,
  parentCornerRadius,
  ...params
}: GetFrontPocketCornerRadiusLimitsParams): CornerRadiusLimitsSchema => {
  const limits = getCornerRadiusLimits({
    ...params,
    cornerRadius: getClosedSideCornerRadius(cornerRadius, pocketOrientation),
    parentCornerRadius: isDefined(parentCornerRadius)
      ? getClosedSideCornerRadius(parentCornerRadius, pocketOrientation)
      : undefined,
  })
  const ignored: NumericFieldLimitsSchema = {
    max: { value: ZERO, reason: 'pocket-opening-corner-radius-ignored', severity: 'info' },
  }
  switch (pocketOrientation) {
    case 'up':
      return { ...limits, topLeftRadius: ignored, topRightRadius: ignored }
    case 'down':
      return { ...limits, bottomLeftRadius: ignored, bottomRightRadius: ignored }
    case 'left':
      return { ...limits, topLeftRadius: ignored, bottomLeftRadius: ignored }
    case 'right':
      return { ...limits, topRightRadius: ignored, bottomRightRadius: ignored }
  }
}

const getClosedSideCornerRadius = (
  cornerRadius: CornerRadiusSchema,
  orientation: PocketOrientationSchema,
): CornerRadiusSchema => {
  switch (orientation) {
    case 'up':
      return { ...cornerRadius, topLeft: ZERO, topRight: ZERO }
    case 'down':
      return { ...cornerRadius, bottomLeft: ZERO, bottomRight: ZERO }
    case 'left':
      return { ...cornerRadius, topLeft: ZERO, bottomLeft: ZERO }
    case 'right':
      return { ...cornerRadius, topRight: ZERO, bottomRight: ZERO }
  }
}
