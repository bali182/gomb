import { getPocketStepLimits } from './getPocketStepLimits'
import { getStretchLimits } from './getStretchLimits'

export const partialLimits = {
  stretch: getStretchLimits,
  pocketStep: getPocketStepLimits,
}
