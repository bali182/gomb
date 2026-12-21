import type {
  AccessorOwnerSchema,
  ComputedComponentAccessorSchema,
  OptionalAccessorSchema,
} from '../../schemas/accessors'
import type {
  ComputedComponentSchema,
  ComputedFrontPocketSchema,
  ComputedGuideSchema,
  ComputedPanelSchema,
  ComputedPocketClusterSchema,
  ComputedPocketItemSchema,
  ComputedPocketSchema,
  ComputedRootPanelFaceSchema,
  ComputedRootPanelSchema,
  ComputedTPocketSchema,
} from '../../schemas/computed'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class ComputedComponentAccessor extends BaseStrictAccessor implements ComputedComponentAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<ComputedComponentAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.byId = this.byId.bind(this)
    this.children = this.children.bind(this)
    this.childIds = this.childIds.bind(this)
    this.rootPanelFace = this.rootPanelFace.bind(this)
    this.rootPanelFaceOf = this.rootPanelFaceOf.bind(this)
    this.pocket = this.pocket.bind(this)
    this.pocketItem = this.pocketItem.bind(this)
    this.rootPanel = this.rootPanel.bind(this)
    this.panel = this.panel.bind(this)
    this.guide = this.guide.bind(this)
    this.pocketCluster = this.pocketCluster.bind(this)
    this.tPocket = this.tPocket.bind(this)
    this.frontPocket = this.frontPocket.bind(this)
    this.parent = this.parent.bind(this)
  }

  byId(id: string): ComputedComponentSchema {
    return this.requireResult(this.optional.byId(id), 'component')
  }

  children(id: string): ComputedComponentSchema[] {
    return this.childIds(id).map(this.byId)
  }

  childIds(id: string): string[] {
    this.byId(id)
    return this.optional.childIds(id)
  }
  rootPanelFace(id: string): ComputedRootPanelFaceSchema {
    return this.requireResult(this.optional.rootPanelFace(id), 'root panel face')
  }
  rootPanelFaceOf(id: string): ComputedRootPanelFaceSchema {
    return this.requireResult(this.optional.rootPanelFaceOf(id), 'root panel face')
  }

  pocket(id: string): ComputedPocketSchema {
    return this.requireResult(this.optional.pocket(id), 'pocket')
  }

  pocketItem(pocketId: string, itemId: string): ComputedPocketItemSchema {
    return this.requireResult(this.optional.pocketItem(pocketId, itemId), 'pocket item')
  }

  rootPanel(id?: string): ComputedRootPanelSchema {
    return this.requireResult(this.optional.rootPanel(id), 'root panel')
  }

  panel(id: string): ComputedPanelSchema {
    return this.requireResult(this.optional.panel(id), 'panel')
  }

  guide(id: string): ComputedGuideSchema {
    return this.requireResult(this.optional.guide(id), 'guide')
  }

  pocketCluster(id: string): ComputedPocketClusterSchema {
    return this.requireResult(this.optional.pocketCluster(id), 'pocket cluster')
  }

  tPocket(id: string): ComputedTPocketSchema {
    return this.requireResult(this.optional.tPocket(id), 't-pocket')
  }

  frontPocket(id: string): ComputedFrontPocketSchema {
    return this.requireResult(this.optional.frontPocket(id), 'front pocket')
  }

  parent(id: string): ComputedComponentSchema {
    return this.requireResult(this.optional.parent(id), 'parent')
  }
}
