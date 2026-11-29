import type { IconType } from 'react-icons'
import {
  PiCardsThreeDuotone,
  PiLinkSimpleHorizontal,
  PiNeedleDuotone,
  PiRectangleDuotone,
  PiSelection,
  PiWalletDuotone,
} from 'react-icons/pi'
import { HoleIcon } from '../components/icons/HoleIcon'
import { OpticalIllusionFrontPocketIcon } from '../components/icons/OpticalIllusionFrontPocketIcon'
import { OpticalIllusionPocketOpeningIcon } from '../components/icons/OpticalIllusionPocketOpeningIcon'
import { OpticalIllusionTPocketIcon } from '../components/icons/OpticalIllusionTPocketIcon'
import { RecessedFrontPocketIcon } from '../components/icons/RecessedFrontPocketIcon'
import { RecessedPocketOpeningIcon } from '../components/icons/RecessedPocketOpeningIcon'
import { RecessedTPocketIcon } from '../components/icons/RecessedTPocketIcon'
import { RootPanelBackFaceIcon } from '../components/icons/RootPanelBackFaceIcon'
import { SlantedFrontPocketIcon } from '../components/icons/SlantedFrontPocketIcon'
import { SlantedPocketOpeningIcon } from '../components/icons/SlantedPocketOpeningIcon'
import { SlantedTPocketIcon } from '../components/icons/SlantedTPocketIcon'
import { StraightFrontPocketIcon } from '../components/icons/StraightFrontPocketIcon'
import { StraightPocketOpeningIcon } from '../components/icons/StraightPocketOpeningIcon'
import { StraightTPocketIcon } from '../components/icons/StraightTPocketIcon'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { SubProjectItemSchema, SubProjectSchema } from '../schemas/subProject'
import { accessors } from './accessors'

const frontPocketIcons: Record<PocketOpeningSchema['type'], IconType> = {
  'optical-illusion': OpticalIllusionFrontPocketIcon,
  straight: StraightFrontPocketIcon,
  recessed: RecessedFrontPocketIcon,
  slanted: SlantedFrontPocketIcon,
}

const tPocketIcons: Record<PocketOpeningSchema['type'], IconType> = {
  'optical-illusion': OpticalIllusionTPocketIcon,
  straight: StraightTPocketIcon,
  recessed: RecessedTPocketIcon,
  slanted: SlantedTPocketIcon,
}

export const getModelIcon = (model: SubProjectItemSchema, subProject: SubProjectSchema): IconType => {
  switch (model.type) {
    case 'root-panel-face':
      return accessors.subProject(subProject).component.rootPanel().backFaceId === model.id
        ? RootPanelBackFaceIcon
        : PiRectangleDuotone
    case 'front-pocket':
      return frontPocketIcons[accessors.subProject(subProject).pocketOpening.byId(model.openingId).type]
    case 't-pocket':
      return tPocketIcons[accessors.subProject(subProject).pocketOpening.byId(model.openingId).type]
    default:
      return getModelIconByType(model.type)
  }
}

export const getModelIconByType = (type: SubProjectItemSchema['type']): IconType => {
  switch (type) {
    case 'equal-binding':
      return PiLinkSimpleHorizontal
    case 'root-panel-face':
      return PiRectangleDuotone
    case 'root-panel':
      return PiWalletDuotone
    case 'front-pocket':
      return frontPocketIcons.straight
    case 't-pocket':
      return tPocketIcons.straight
    case 'guide':
      return PiSelection
    case 'panel':
      return PiRectangleDuotone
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
