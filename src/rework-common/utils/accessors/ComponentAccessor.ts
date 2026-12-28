import type { FaceNameSchema, FaceTraversalTargetSchema } from '../../schemas/common'
import type {
  ComponentSchema,
  FrontPocketSchema,
  PanelSchema,
  PocketSchema,
  TPocketSchema,
} from '../../schemas/components'
import type {
  AccessorOwnerSchema,
  ComponentAccessorSchema,
  OptionalAccessorSchema,
} from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class ComponentAccessor extends BaseStrictAccessor implements ComponentAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<ComponentAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.layers = this.layers.bind(this)
    this.layerIds = this.layerIds.bind(this)
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.children = this.children.bind(this)
    this.childIds = this.childIds.bind(this)
    this.root = this.root.bind(this)
    this.pocket = this.pocket.bind(this)
    this.panel = this.panel.bind(this)
    this.tPocket = this.tPocket.bind(this)
    this.frontPocket = this.frontPocket.bind(this)
    this.parent = this.parent.bind(this)
    this.parentFace = this.parentFace.bind(this)
    this.ancestorFace = this.ancestorFace.bind(this)
    this.ancestors = this.ancestors.bind(this)
    this.ancestorIds = this.ancestorIds.bind(this)
    this.descendants = this.descendants.bind(this)
    this.descendantIds = this.descendantIds.bind(this)
    this.components = this.components.bind(this)
    this.pockets = this.pockets.bind(this)
    this.tPockets = this.tPockets.bind(this)
    this.frontPockets = this.frontPockets.bind(this)
    this.panels = this.panels.bind(this)
  }

  layers(id: string, face: FaceNameSchema): readonly ComponentSchema[] {
    this.byId(id)
    return this.layerIds(id, face).map((layerId) => this.byId(layerId))
  }

  layerIds(id: string, face: FaceNameSchema): readonly string[] {
    this.byId(id)
    return this.optional.layerIds(id, face)
  }

  names(): Set<string> {
    return this.optional.names()
  }

  byId(id: string): ComponentSchema {
    return this.requireResult(this.optional.byId(id), 'component')
  }

  children(id: string, face: FaceNameSchema): readonly ComponentSchema[] {
    return this.childIds(id, face).map((childId) => this.byId(childId))
  }

  childIds(id: string, face: FaceNameSchema): readonly string[] {
    this.byId(id)
    return this.optional.childIds(id, face)
  }

  root(): PanelSchema {
    return this.requireResult(this.optional.root(), 'root panel')
  }

  pocket(id: string): PocketSchema {
    return this.requireResult(this.optional.pocket(id), 'pocket')
  }

  panel(id: string): PanelSchema {
    return this.requireResult(this.optional.panel(id), 'panel')
  }

  tPocket(id: string): TPocketSchema {
    return this.requireResult(this.optional.tPocket(id), 't-pocket')
  }

  frontPocket(id: string): FrontPocketSchema {
    return this.requireResult(this.optional.frontPocket(id), 'front pocket')
  }

  parent(id: string): ComponentSchema {
    return this.requireResult(this.optional.parent(id), 'parent')
  }

  parentFace(id: string): FaceNameSchema {
    return this.requireResult(this.optional.parentFace(id), 'parent face')
  }

  ancestorFace(componentId: string, ancestorId: string): FaceNameSchema {
    return this.requireResult(this.optional.ancestorFace(componentId, ancestorId), 'ancestor face')
  }

  ancestors(id: string, includeSelf = false): readonly ComponentSchema[] {
    this.byId(id)
    return this.ancestorIds(id, includeSelf).map((ancestorId) => this.byId(ancestorId))
  }

  ancestorIds(id: string, includeSelf = false): readonly string[] {
    return this.optional.ancestorIds(id, includeSelf)
  }

  descendants(id: string, face: FaceTraversalTargetSchema, includeSelf = false): readonly ComponentSchema[] {
    this.byId(id)
    return this.descendantIds(id, face, includeSelf).map((descendantId) => this.byId(descendantId))
  }

  descendantIds(id: string, face: FaceTraversalTargetSchema, includeSelf = false): readonly string[] {
    return this.optional.descendantIds(id, face, includeSelf)
  }

  components(): readonly ComponentSchema[] {
    return this.optional.components()
  }

  pockets(): readonly PocketSchema[] {
    return this.optional.pockets()
  }

  tPockets(): readonly TPocketSchema[] {
    return this.optional.tPockets()
  }

  frontPockets(): readonly FrontPocketSchema[] {
    return this.optional.frontPockets()
  }

  panels(): readonly PanelSchema[] {
    return this.optional.panels()
  }
}
