import type { IconType } from 'react-icons'
import { PiCreditCard, PiMoney, PiSelection } from 'react-icons/pi'
import type { PocketItemInferedTypeSchema } from '../schemas/pocketItem'

export const getPocketItemIcon = (type: PocketItemInferedTypeSchema): IconType => {
  switch (type) {
    case 'card':
      return PiCreditCard
    case 'banknote':
      return PiMoney
    case 'custom':
      return PiSelection
  }
}
