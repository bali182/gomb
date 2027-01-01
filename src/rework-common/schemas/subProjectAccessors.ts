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

/** Owner information reported by strict accessor lookup errors. */
export type AccessorOwnerSchema = {
  /** Accessor kind, such as `assembly`. */
  type: string
  /** Owner ID. */
  id: string
  /** Optional owner name shown in parentheses. */
  name?: string
}

/**
 * Optional counterpart of accessor interface `T`.
 * Singular results become `T | undefined`; collection results keep their type.
 *
 * @template T Accessor interface.
 */
export type OptionalAccessorSchema<T> = {
  [K in keyof T]: T[K] extends (...args: infer Args) => infer Result
    ? (...args: Args) => Result extends readonly unknown[] | Set<unknown> ? Result : Result | undefined
    : T[K]
}

/**
 * Accessor interface `T` with its optional counterpart under `optional`.
 *
 * @template T Accessor interface.
 */
export type AccessorWithOptionalSchema<T> = T & {
  optional: OptionalAccessorSchema<T>
}

export type ComponentAccessorSchema = {
  byId(id: string): ComponentSchema

  /**
   * Lists direct child IDs on a face in source order, as stored.
   *
   * @param id Parent component ID.
   * @param face Face hosting the children.
   */
  childIds(id: string, face: FaceNameSchema): readonly string[]

  /**
   * Resolves direct children on a face in source order.
   *
   * @param id Parent component ID.
   * @param face Face hosting the children.
   */
  children(id: string, face: FaceNameSchema): readonly ComponentSchema[]

  /** Resolves the assembly root. Currently only a panel can be the root. */
  root(): PanelSchema
  pocket(id: string): PocketSchema
  panel(id: string): PanelSchema
  tPocket(id: string): TPocketSchema
  frontPocket(id: string): FrontPocketSchema

  /**
   * Resolves the immediate parent of a component.
   *
   * @param id Component ID.
   */
  parent(id: string): ComponentSchema

  /**
   * Resolves the name of the face on which the immediate parent hosts the component.
   *
   * @param id Component ID.
   */
  parentFace(id: string): FaceNameSchema

  /**
   * Resolves the name of the face on which the given ancestor hosts the direct
   * child on the path toward the component.
   * Equal IDs and non-ancestors have no result.
   *
   * @param componentId Component whose ancestry is traced.
   * @param ancestorId Ancestor whose hosting face is requested.
   */
  ancestorFace(componentId: string, ancestorId: string): FaceNameSchema

  components(): readonly ComponentSchema[]
  pockets(): readonly PocketSchema[]
  tPockets(): readonly TPocketSchema[]
  frontPockets(): readonly FrontPocketSchema[]
  panels(): readonly PanelSchema[]

  /**
   * Lists the parent chain from the immediate parent to the root.
   *
   * @param id Component whose ancestors are requested.
   * @param includeSelf Whether to include the component first.
   */
  ancestors(id: string, includeSelf?: boolean): readonly ComponentSchema[]

  /**
   * Lists IDs of the parent chain from the immediate parent to the root.
   *
   * @param id Component whose ancestor IDs are requested.
   * @param includeSelf Whether to include the component ID first.
   */
  ancestorIds(id: string, includeSelf?: boolean): readonly string[]

  /**
   * Lists descendants in pre-order for the face traversal. `both` visits front
   * children before back children at each level; T-pockets have no descendants.
   *
   * @param id Component whose descendants are requested.
   * @param face Face traversal target.
   * @param includeSelf Whether to include the component first.
   */
  descendants(id: string, face: FaceTraversalTargetSchema, includeSelf?: boolean): readonly ComponentSchema[]

  /**
   * Lists IDs of descendants in pre-order for the face traversal. `both` visits
   * front children before back children at each level; T-pockets have no descendants.
   *
   * @param id Component whose descendant IDs are requested.
   * @param face Face traversal target.
   * @param includeSelf Whether to include the component ID first.
   */
  descendantIds(id: string, face: FaceTraversalTargetSchema, includeSelf?: boolean): readonly string[]

  /**
   * Resolves the layer stack viewed from a face in draw order. A material-less
   * panel is omitted while its children remain in place. T-pocket children
   * contribute no layers.
   *
   * @param id Component whose layers are requested.
   * @param face Face from which the layers are viewed.
   */
  layers(id: string, face: FaceNameSchema): readonly ComponentSchema[]

  /**
   * Lists layer IDs viewed from a face in draw order. A material-less panel adds
   * no ID while its children remain in place. T-pocket children contribute no IDs.
   *
   * @param id Component whose layer IDs are requested.
   * @param face Face from which the layers are viewed.
   */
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

  /**
   * Resolves the implicit entry. A component target enters at the target
   * component, a hole target at the component containing it, a T-pocket line at
   * its target T-pocket, and a pocket-cluster line at the route T-pocket. The
   * stored entry face is preserved.
   *
   * @param stitchLineId Stitch line.
   * @param pocketId Route T-pocket for pocket-cluster lines; ignored otherwise.
   */
  defaultEntry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema>

  /**
   * Resolves the stored entry override or the implicit entry. The stored entry
   * face is preserved. Faces and layer positions are not validated.
   *
   * @param stitchLineId Stitch line.
   * @param pocketId Route T-pocket for pocket-cluster lines; ignored otherwise.
   */
  entry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema>

  /**
   * Computes the default exit from the resolved entry side and material stack.
   * On the target's own side it is the far material end behind the target;
   * otherwise it is the target-side end. Faces and layers are not validated.
   *
   * @param stitchLineId Stitch line.
   * @param pocketId Route T-pocket for pocket-cluster lines; ignored otherwise.
   */
  defaultExit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema

  /**
   * Resolves the stored exit override or the default exit. Faces and layer
   * positions are not validated.
   *
   * @param stitchLineId Stitch line.
   * @param pocketId Route T-pocket for pocket-cluster lines; ignored otherwise.
   */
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

  /**
   * Lists bindings with a field targeting the model path, once per binding, in
   * binding record order.
   *
   * @param modelId Target model ID.
   * @param path Target path within the model.
   */
  byPath(modelId: string, path: ModelBindingPathSchema): readonly BindingSchema[]

  /**
   * Resolves the model selected by a binding-field type and model ID.
   * Pocket-opening field types resolve only openings of the matching subtype.
   *
   * @param type Binding-field type selecting the model accessor.
   * @param modelId Target model ID.
   */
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
