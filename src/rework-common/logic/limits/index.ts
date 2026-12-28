import { getPocketStepLimits } from './getPocketStepLimits.internal'
import { getStretchLimits } from './getStretchLimits.internal'

export const partialLimits = {
  stretch: getStretchLimits,
  pocketStep: getPocketStepLimits,
}
