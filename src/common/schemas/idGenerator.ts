import type { OrientationSchema } from './common'
import type { PocketItemTemplateIdSchema } from './pocketItemTemplate'

export type IdPrefixSchema =
  | 'project'
  | 'assembly'
  | 'root-panel-face'
  | 'root-panel-face-binding-field'
  | 'root-panel'
  | 'panel'
  | 'guide'
  | 'pocket-cluster'
  | 'front-pocket'
  | 't-pocket'
  | 't-pocket-stitch-line'
  | 'component-bounds-stitch-line'
  | 'hole'
  | 'pocket-item'
  | 'straight-pocket-opening'
  | 'recessed-pocket-opening'
  | 'slanted-pocket-opening'
  | 'optical-illusion-pocket-opening'
  | 'equal-binding'
  | 'pocket-item-binding-field'
  | 'root-panel-binding-field'
  | 'panel-binding-field'
  | 'guide-binding-field'
  | 'pocket-cluster-binding-field'
  | 'front-pocket-binding-field'
  | 't-pocket-binding-field'
  | 'hole-binding-field'
  | 'recessed-binding-field'
  | 'slanted-binding-field'
  | 'optical-illusion-binding-field'
  | 'component-bounds-stitch-line-binding-field'
  | 't-pocket-stitch-line-binding-field'

export type IdGeneratorSchema = {
  get(prefix: IdPrefixSchema, forbidden?: ReadonlySet<string>): string
  getAndForbid(prefix: IdPrefixSchema, forbidden: Set<string>): string
}

export type PocketItemNameParamsSchema = {
  templateId: PocketItemTemplateIdSchema
  orientation: OrientationSchema
}

export type NameParamsByPrefixSchema = {
  'pocket-item': PocketItemNameParamsSchema
}

export type NamePrefixWithoutParamsSchema = Exclude<IdPrefixSchema, keyof NameParamsByPrefixSchema>

export type DefaultNameRequestSchema = {
  prefix: NamePrefixWithoutParamsSchema
  params?: never
}

export type NameRequestWithParamsSchema<Prefix extends keyof NameParamsByPrefixSchema> = {
  prefix: Prefix
  params: NameParamsByPrefixSchema[Prefix]
}

export type NameRequestSchema = DefaultNameRequestSchema | NameRequestWithParamsSchema<'pocket-item'>

export type NameGeneratorSchema = {
  get(request: NameRequestSchema, forbidden?: ReadonlySet<string>): string
  getByBaseName(baseName: string, forbidden?: ReadonlySet<string>): string
  getAndForbid(request: NameRequestSchema, forbidden: Set<string>): string
  getByBaseNameAndForbid(baseName: string, forbidden: Set<string>): string
}
