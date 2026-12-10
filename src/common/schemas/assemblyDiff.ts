import type { BindingSchema } from './bindings'
import type { ComponentSchema } from './components'
import type { HoleSchema } from './hole'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpening'
import type { StitchLineSchema } from './stitching'

export type ChangeSchema<T> = {
  before: T | undefined
  after: T | undefined
}

export type AssemblyDiffSchema = {
  root?: ChangeSchema<string>
  defaultPocketOpening?: ChangeSchema<string>
  components: Record<string, ChangeSchema<ComponentSchema>>
  holes: Record<string, ChangeSchema<HoleSchema>>
  stitchLines: Record<string, ChangeSchema<StitchLineSchema>>
  pocketItems: Record<string, ChangeSchema<PocketItemSchema>>
  pocketOpenings: Record<string, ChangeSchema<PocketOpeningSchema>>
  bindings: Record<string, ChangeSchema<BindingSchema>>
}
