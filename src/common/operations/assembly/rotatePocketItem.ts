import type { BaseAssemblyOperationParamsSchema, RotatePocketItemParamsSchema } from '../../schemas/operations'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { AssemblySchema } from '../../schemas/subProject'
import type { TranslationSchema } from '../../translations/translationSchema'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { updatePocketItem } from './updatePocketItem'

export const rotatePocketItem = (
  base: BaseAssemblyOperationParamsSchema,
  { id }: RotatePocketItemParamsSchema,
): AssemblySchema => {
  const { assembly, t, name: nameGenerator } = base
  const accessor = accessors.assembly(assembly)
  const item = accessor.optional.pocketItem.byId(id)
  if (!isDefined(item)) {
    return assembly
  }

  let name = getRotatedPocketItemName(item, t)
  if (name !== item.name) {
    const forbiddenNames = accessor.pocketItem.names()
    forbiddenNames.delete(item.name)
    if (forbiddenNames.has(name)) {
      name = nameGenerator.getByBaseName(name, forbiddenNames)
    }
  }

  return updatePocketItem(base, { pocketItem: { ...item, name, width: item.height, height: item.width } })
}

const getRotatedPocketItemName = (item: PocketItemSchema, t: TranslationSchema): string => {
  const { name, width, height } = item
  const { portrait, landscape } = t.project.editors.enums.components.itemOrientation
  const pattern = new RegExp(`^(.+) \\((${portrait}|${landscape})\\)(?: (\\d+))?$`, 'i')
  const match = pattern.exec(name)
  if (!isDefined(match)) {
    return name
  }

  const [, baseName, orientationLabel, number] = match
  const currentLabel = orientationLabel.toLowerCase()
  const rotatedLabel = (
    height > width || (height === width && currentLabel === portrait.toLowerCase()) ? landscape : portrait
  ).toLowerCase()
  if (currentLabel === rotatedLabel) {
    return name
  }

  const rotatedName = `${baseName} (${rotatedLabel})`
  return isDefined(number) ? `${rotatedName} ${number}` : rotatedName
}
