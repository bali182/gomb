import { getCornerRadiusLimits } from './getCornerRadiusLimits'
import { getFrontPocketCornerRadiusLimits } from './getFrontPocketCornerRadiusLimits'
import { getPocketStepLimits } from './getPocketStepLimits'
import { getStretchLimits } from './getStretchLimits'

export const partialLimits = {
  cornerRadius: getCornerRadiusLimits,
  frontPocketCornerRadius: getFrontPocketCornerRadiusLimits,
  stretch: getStretchLimits,
  pocketStep: getPocketStepLimits,
}
