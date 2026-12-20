import type { IconType } from 'react-icons'
import { PiRectangleDuotone } from 'react-icons/pi'
import { OpticalIllusionFrontPocketIcon } from '../components/icons/OpticalIllusionFrontPocketIcon'
import { OpticalIllusionTPocketIcon } from '../components/icons/OpticalIllusionTPocketIcon'
import { RecessedFrontPocketIcon } from '../components/icons/RecessedFrontPocketIcon'
import { RecessedTPocketIcon } from '../components/icons/RecessedTPocketIcon'
import { RootPanelBackFaceIcon } from '../components/icons/RootPanelBackFaceIcon'
import { SlantedFrontPocketIcon } from '../components/icons/SlantedFrontPocketIcon'
import { SlantedTPocketIcon } from '../components/icons/SlantedTPocketIcon'
import { StraightFrontPocketIcon } from '../components/icons/StraightFrontPocketIcon'
import { StraightTPocketIcon } from '../components/icons/StraightTPocketIcon'
import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { PocketItemInferedTypeSchema, PocketItemSchema } from '../schemas/pocketItem'
import type { PocketOpeningSchema } from '../schemas/pocketOpening'
import type { AssemblyItemSchema } from '../schemas/subProject'
import { getModelIconByType } from './getModelIconByType'
import { getPocketItemIcon } from './getPocketItemIcon'

export type GetModelIconParams = {
  accessor: AssemblyAccessorSchema
  inferPocketItemType: (item: PocketItemSchema) => PocketItemInferedTypeSchema
}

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

export const getModelIcon = (
  model: AssemblyItemSchema,
  { accessor, inferPocketItemType }: GetModelIconParams,
): IconType => {
  switch (model.type) {
    case 'root-panel-face':
      return accessor.component.rootPanel().backFaceId === model.id ? RootPanelBackFaceIcon : PiRectangleDuotone
    case 'front-pocket':
      return frontPocketIcons[accessor.pocketOpening.byId(model.openingId).type]
    case 't-pocket':
      return tPocketIcons[accessor.pocketOpening.byId(model.openingId).type]
    case 'pocket-item':
      return getPocketItemIcon(inferPocketItemType(model))
    default:
      return getModelIconByType(model.type)
  }
}
