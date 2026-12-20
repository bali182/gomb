import type { IconType } from 'react-icons'
import {
  PiCardsThreeDuotone,
  PiCreditCard,
  PiLinkSimpleHorizontal,
  PiNeedleDuotone,
  PiRectangleDuotone,
  PiSelection,
  PiWalletDuotone,
} from 'react-icons/pi'
import { HoleIcon } from '../components/icons/HoleIcon'
import { OpticalIllusionPocketOpeningIcon } from '../components/icons/OpticalIllusionPocketOpeningIcon'
import { RecessedPocketOpeningIcon } from '../components/icons/RecessedPocketOpeningIcon'
import { SlantedPocketOpeningIcon } from '../components/icons/SlantedPocketOpeningIcon'
import { StraightFrontPocketIcon } from '../components/icons/StraightFrontPocketIcon'
import { StraightPocketOpeningIcon } from '../components/icons/StraightPocketOpeningIcon'
import { StraightTPocketIcon } from '../components/icons/StraightTPocketIcon'
import type { AssemblyItemSchema } from '../schemas/subProject'

export const getModelIconByType = (type: AssemblyItemSchema['type']): IconType => {
  switch (type) {
    case 'equal-binding':
      return PiLinkSimpleHorizontal
    case 'root-panel-face':
      return PiRectangleDuotone
    case 'root-panel':
      return PiWalletDuotone
    case 'front-pocket':
      return StraightFrontPocketIcon
    case 't-pocket':
      return StraightTPocketIcon
    case 'guide':
      return PiSelection
    case 'panel':
      return PiRectangleDuotone
    case 'pocket-item':
      return PiCreditCard
    case 'pocket-cluster':
      return PiCardsThreeDuotone
    case 'hole':
      return HoleIcon
    case 'component-bounds-stitch-line':
      return PiNeedleDuotone
    case 't-pocket-stitch-line':
      return PiNeedleDuotone
    case 'straight':
      return StraightPocketOpeningIcon
    case 'slanted':
      return SlantedPocketOpeningIcon
    case 'recessed':
      return RecessedPocketOpeningIcon
    case 'optical-illusion':
      return OpticalIllusionPocketOpeningIcon
  }
}
