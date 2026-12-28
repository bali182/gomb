import type { BindingFieldTypeSchema, BindingSchema, ModelBindingPathSchema } from './bindings'
import type { ComponentReferenceSchema, EntryTargetSchema, FaceNameSchema, FaceTraversalTargetSchema } from './common'
import type { ComponentSchema, FrontPocketSchema, PanelSchema, PocketSchema, TPocketSchema } from './components'
import type { HoleSchema } from './hole'
import type { ModelObjectSchema } from './modelObject'
import type { PocketItemSchema } from './pocketItem'
import type { PocketOpeningSchema } from './pocketOpenings'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  StitchLineSchema,
  TPocketStitchLineSchema,
} from './stitching'
import type { StitchLineVisualsSchema } from './stitchingVisuals'
import type { SubProjectSchema } from './subProjects'

export type AccessorOwnerSchema = {
  type: string
  id: string
  name?: string
}

export type OptionalAccessorSchema<T> = {
  [K in keyof T]: T[K] extends (...args: infer Args) => infer Result
    ? (...args: Args) => Result extends readonly unknown[] | Set<unknown> ? Result : Result | undefined
    : T[K]
}

export type AccessorWithOptionalSchema<T> = T & {
  optional: OptionalAccessorSchema<T>
}

export type ComponentAccessorSchema = {
  byId(id: string): ComponentSchema
  childIds(id: string, face: FaceNameSchema): readonly string[]
  children(id: string, face: FaceNameSchema): readonly ComponentSchema[]
  root(): PanelSchema
  pocket(id: string): PocketSchema
  panel(id: string): PanelSchema
  tPocket(id: string): TPocketSchema
  frontPocket(id: string): FrontPocketSchema
  parent(id: string): ComponentSchema
  parentFace(id: string): FaceNameSchema
  ancestorFace(componentId: string, ancestorId: string): FaceNameSchema
  components(): readonly ComponentSchema[]
  pockets(): readonly PocketSchema[]
  tPockets(): readonly TPocketSchema[]
  frontPockets(): readonly FrontPocketSchema[]
  panels(): readonly PanelSchema[]
  ancestors(id: string, includeSelf?: boolean): readonly ComponentSchema[]
  ancestorIds(id: string, includeSelf?: boolean): readonly string[]
  descendants(id: string, face: FaceTraversalTargetSchema, includeSelf?: boolean): readonly ComponentSchema[]
  descendantIds(id: string, face: FaceTraversalTargetSchema, includeSelf?: boolean): readonly string[]
  layers(id: string, face: FaceNameSchema): readonly ComponentSchema[]
  layerIds(id: string, face: FaceNameSchema): readonly string[]
  names(): Set<string>
}

export type StitchLineAccessorSchema = {
  byId(id: string): StitchLineSchema
  stitchLines(): readonly StitchLineSchema[]
  bounds(id: string): ComponentBoundsStitchLineSchema
  tPocket(id: string): TPocketStitchLineSchema
  pocketCluster(id: string): PocketClusterStitchLineSchema
  byOwner(componentId: string): readonly StitchLineSchema[]
  defaultEntry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema>
  entry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema>
  defaultExit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema
  exit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema
  names(): Set<string>
}

export type PocketItemAccessorSchema = {
  byId(id: string): PocketItemSchema
  pocketItems(): readonly PocketItemSchema[]
  names(): Set<string>
}

export type PocketOpeningAccessorSchema = {
  byId(id: string): PocketOpeningSchema
  defaultOpening(): PocketOpeningSchema
  pocketOpenings(): readonly PocketOpeningSchema[]
  names(): Set<string>
}

export type HoleAccessorSchema = {
  byId(id: string): HoleSchema
  names(): Set<string>
}

export type StitchLineVisualAccessorSchema = {
  byId(id: string): StitchLineVisualsSchema
  stitchLineVisuals(): readonly StitchLineVisualsSchema[]
  names(): Set<string>
}

export type BindingAccessorSchema = {
  byId(id: string): BindingSchema
  byModel(modelId: string): readonly BindingSchema[]
  byPath(modelId: string, path: ModelBindingPathSchema): readonly BindingSchema[]
  model(type: BindingFieldTypeSchema, modelId: string): ModelObjectSchema
  bindings(): readonly BindingSchema[]
}

export type OptionalAssemblyAccessorSchema = {
  binding: OptionalAccessorSchema<BindingAccessorSchema>
  pocketItem: OptionalAccessorSchema<PocketItemAccessorSchema>
  pocketOpening: OptionalAccessorSchema<PocketOpeningAccessorSchema>
  component: OptionalAccessorSchema<ComponentAccessorSchema>
  stitchLine: OptionalAccessorSchema<StitchLineAccessorSchema>
  stitchLineVisual: OptionalAccessorSchema<StitchLineVisualAccessorSchema>
  hole: OptionalAccessorSchema<HoleAccessorSchema>
}

export type AssemblyAccessorSchema = {
  binding: BindingAccessorSchema
  pocketItem: PocketItemAccessorSchema
  pocketOpening: PocketOpeningAccessorSchema
  component: ComponentAccessorSchema
  stitchLine: StitchLineAccessorSchema
  stitchLineVisual: StitchLineVisualAccessorSchema
  hole: HoleAccessorSchema
  optional: OptionalAssemblyAccessorSchema
}

export type StrictProjectAccessorSchema = {
  subProject(id: string): SubProjectSchema
}

export type ProjectAccessorSchema = AccessorWithOptionalSchema<StrictProjectAccessorSchema>
