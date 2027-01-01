import type { FaceNameSchema, FaceTraversalTargetSchema } from '../../schemas/common'
import type {
  ComponentSchema,
  FrontPocketSchema,
  PanelSchema,
  PocketSchema,
  TPocketSchema,
} from '../../schemas/components'
import type { ComponentFaceSchema } from '../../schemas/face'
import type { ComponentAccessorSchema, OptionalAccessorSchema } from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { getOppositeFace } from '../face'
import { has } from '../has'
import { isDefined } from '../isDefined'
import { narrowers } from '../narrowers'

export class OptionalComponentAccessor implements OptionalAccessorSchema<ComponentAccessorSchema> {
  private readonly assembly: AssemblySchema
  private readonly allComponents: ComponentSchema[]
  private readonly parents = new Map<string, ComponentSchema>()
  private readonly parentFaces = new Map<string, FaceNameSchema>()

  constructor(assembly: AssemblySchema) {
    this.assembly = assembly
    this.allComponents = Object.values(assembly.components)
    const faces: readonly FaceNameSchema[] = ['front', 'back']
    for (const parent of this.allComponents) {
      for (const face of faces) {
        for (const childId of OptionalComponentAccessor.getFaceChildIds(parent, face)) {
          if (!this.parents.has(childId)) {
            this.parents.set(childId, parent)
            this.parentFaces.set(childId, face)
          }
        }
      }
    }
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
    return this.layerIds(id, face)
      .map((layerId) => this.byId(layerId))
      .filter(isDefined)
  }

  layerIds(id: string, face: FaceNameSchema): readonly string[] {
    const component = this.byId(id)
    if (!isDefined(component) || !isDefined(OptionalComponentAccessor.getFace(component, face))) {
      return []
    }
    const ids: string[] = []
    this.appendLayerIds(component, face, ids, new Set<string>())
    return ids
  }

  names(): Set<string> {
    return new Set(this.allComponents.map((component) => component.name))
  }

  byId(id: string): ComponentSchema | undefined {
    return has(this.assembly.components, id) ? this.assembly.components[id] : undefined
  }

  children(id: string, face: FaceNameSchema): readonly ComponentSchema[] {
    return this.childIds(id, face)
      .map((childId) => this.byId(childId))
      .filter(isDefined)
  }

  childIds(id: string, face: FaceNameSchema): readonly string[] {
    const component = this.byId(id)
    return isDefined(component) ? OptionalComponentAccessor.getFaceChildIds(component, face) : []
  }

  root(): PanelSchema | undefined {
    const rootId = this.assembly.root
    return isDefined(rootId) ? this.panel(rootId) : undefined
  }

  pocket(id: string): PocketSchema | undefined {
    const value = this.byId(id)
    return isDefined(value) && narrowers.is.pocket(value) ? value : undefined
  }

  panel(id: string): PanelSchema | undefined {
    const value = this.byId(id)
    return isDefined(value) && narrowers.is.panel(value) ? value : undefined
  }

  tPocket(id: string): TPocketSchema | undefined {
    const value = this.byId(id)
    return isDefined(value) && narrowers.is.tPocket(value) ? value : undefined
  }

  frontPocket(id: string): FrontPocketSchema | undefined {
    const value = this.byId(id)
    return isDefined(value) && narrowers.is.frontPocket(value) ? value : undefined
  }

  parent(id: string): ComponentSchema | undefined {
    return this.parents.get(id)
  }

  parentFace(id: string): FaceNameSchema | undefined {
    const parent = this.parent(id)
    return isDefined(parent) ? this.ancestorFace(id, parent.id) : undefined
  }

  ancestorFace(componentId: string, ancestorId: string): FaceNameSchema | undefined {
    if (componentId === ancestorId) {
      return undefined
    }
    const visited = new Set<string>()
    let currentId = componentId
    while (!visited.has(currentId)) {
      visited.add(currentId)
      const parent = this.parent(currentId)
      if (!isDefined(parent)) {
        return undefined
      }
      if (parent.id === ancestorId) {
        return this.parentFaces.get(currentId)
      }
      currentId = parent.id
    }
    return undefined
  }

  ancestors(id: string, includeSelf = false): readonly ComponentSchema[] {
    return this.ancestorIds(id, includeSelf)
      .map((ancestorId) => this.byId(ancestorId))
      .filter(isDefined)
  }

  ancestorIds(id: string, includeSelf = false): readonly string[] {
    const ancestorIds: string[] = includeSelf ? [id] : []
    const visited = new Set<string>([id])
    let parent = this.parent(id)
    while (isDefined(parent) && !visited.has(parent.id)) {
      ancestorIds.push(parent.id)
      visited.add(parent.id)
      parent = this.parent(parent.id)
    }
    return ancestorIds
  }

  descendants(id: string, face: FaceTraversalTargetSchema, includeSelf = false): readonly ComponentSchema[] {
    return this.descendantIds(id, face, includeSelf)
      .map((descendantId) => this.byId(descendantId))
      .filter(isDefined)
  }

  descendantIds(id: string, face: FaceTraversalTargetSchema, includeSelf = false): readonly string[] {
    const descendantIds: string[] = includeSelf ? [id] : []
    const visited = new Set<string>([id])
    const pendingIds = [...this.traversalChildIds(id, face)].reverse()
    while (pendingIds.length > 0) {
      const childId = pendingIds.pop()
      if (!isDefined(childId) || visited.has(childId)) {
        continue
      }
      visited.add(childId)
      descendantIds.push(childId)
      const childIds = this.traversalChildIds(childId, face)
      for (let index = childIds.length - 1; index >= 0; index--) {
        pendingIds.push(childIds[index])
      }
    }
    return descendantIds
  }

  components(): readonly ComponentSchema[] {
    return this.allComponents
  }

  pockets(): readonly PocketSchema[] {
    return this.allComponents.filter(narrowers.is.pocket)
  }

  tPockets(): readonly TPocketSchema[] {
    return this.allComponents.filter(narrowers.is.tPocket)
  }

  frontPockets(): readonly FrontPocketSchema[] {
    return this.allComponents.filter(narrowers.is.frontPocket)
  }

  panels(): readonly PanelSchema[] {
    return this.allComponents.filter(narrowers.is.panel)
  }

  private traversalChildIds(id: string, face: FaceTraversalTargetSchema): readonly string[] {
    switch (face) {
      case 'front':
        return this.childIds(id, 'front')
      case 'back':
        return this.childIds(id, 'back')
      case 'both':
        return [...this.childIds(id, 'front'), ...this.childIds(id, 'back')]
    }
  }

  private appendLayerIds(component: ComponentSchema, face: FaceNameSchema, ids: string[], visited: Set<string>): void {
    if (visited.has(component.id)) {
      return
    }
    visited.add(component.id)

    if (narrowers.is.tPocket(component)) {
      ids.push(component.id)
      return
    }

    const oppositeFace = getOppositeFace(face)
    const oppositeChildIds = OptionalComponentAccessor.getFaceChildIds(component, oppositeFace)
    for (let index = oppositeChildIds.length - 1; index >= 0; index--) {
      const child = this.byId(oppositeChildIds[index])
      if (isDefined(child)) {
        this.appendLayerIds(child, 'front', ids, visited)
      }
    }

    if (!narrowers.is.panel(component) || component.material) {
      ids.push(component.id)
    }

    for (const childId of OptionalComponentAccessor.getFaceChildIds(component, face)) {
      const child = this.byId(childId)
      if (isDefined(child)) {
        this.appendLayerIds(child, 'front', ids, visited)
      }
    }
  }

  private static getFace(component: ComponentSchema, face: FaceNameSchema): ComponentFaceSchema | undefined {
    switch (face) {
      case 'front':
        return component.front
      case 'back':
        return component.back
    }
  }

  private static getFaceChildIds(component: ComponentSchema, face: FaceNameSchema): readonly string[] {
    if (narrowers.is.tPocket(component)) {
      return []
    }
    const componentFace = OptionalComponentAccessor.getFace(component, face)
    return isDefined(componentFace) ? componentFace.children : []
  }
}
