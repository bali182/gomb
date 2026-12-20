import type { BaseAssemblyOperationParamsSchema, ClonePocketItemParamsSchema } from '../../schemas/operations'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getAssemblyIds } from '../../utils/idCollectorUtils'
import { isDefined } from '../../utils/isDefined'

export const clonePocketItem = (
  { assembly, id: idGenerator, name: nameGenerator }: BaseAssemblyOperationParamsSchema,
  { id }: ClonePocketItemParamsSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const source = accessor.optional.pocketItem.byId(id)
  if (!isDefined(source)) {
    return assembly
  }

  const clone: PocketItemSchema = {
    ...source,
    id: idGenerator.get('pocket-item', getAssemblyIds(assembly)),
    name: nameGenerator.getByBaseName(source.name, accessor.pocketItem.names()),
  }
  return { ...assembly, pocketItems: { ...assembly.pocketItems, [clone.id]: clone } }
}
