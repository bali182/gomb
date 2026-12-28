import type { ComponentReferenceSchema, EntryTargetSchema, FaceNameSchema } from '../../schemas/common'
import type { ComponentSchema } from '../../schemas/components'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  StitchLineSchema,
  TPocketStitchLineSchema,
} from '../../schemas/stitching'
import type {
  ComponentAccessorSchema,
  HoleAccessorSchema,
  OptionalAccessorSchema,
  StitchLineAccessorSchema,
} from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { getOppositeFace } from '../face'
import { has } from '../has'
import { isDefined } from '../isDefined'
import { narrowers } from '../narrowers'

export class OptionalStitchLineAccessor implements OptionalAccessorSchema<StitchLineAccessorSchema> {
  private readonly allStitchLines: StitchLineSchema[]
  private readonly stitchLinesByOwner = new Map<string, StitchLineSchema[]>()

  constructor(
    private readonly assembly: AssemblySchema,
    private readonly holes: OptionalAccessorSchema<HoleAccessorSchema>,
    private readonly component: OptionalAccessorSchema<ComponentAccessorSchema>,
  ) {
    this.allStitchLines = Object.values(assembly.stitchLines)
    for (const stitchLine of this.allStitchLines) {
      const ownerId = OptionalStitchLineAccessor.getOwnerId(stitchLine, this.holes)
      if (!isDefined(ownerId)) {
        continue
      }
      const ownedStitchLines = this.stitchLinesByOwner.get(ownerId) ?? []
      ownedStitchLines.push(stitchLine)
      this.stitchLinesByOwner.set(ownerId, ownedStitchLines)
    }
    this.names = this.names.bind(this)
    this.byId = this.byId.bind(this)
    this.stitchLines = this.stitchLines.bind(this)
    this.bounds = this.bounds.bind(this)
    this.tPocket = this.tPocket.bind(this)
    this.pocketCluster = this.pocketCluster.bind(this)
    this.byOwner = this.byOwner.bind(this)
    this.defaultEntry = this.defaultEntry.bind(this)
    this.entry = this.entry.bind(this)
    this.defaultExit = this.defaultExit.bind(this)
    this.exit = this.exit.bind(this)
  }

  names(): Set<string> {
    return new Set(this.allStitchLines.map((stitchLine) => stitchLine.name))
  }

  byId(id: string): StitchLineSchema | undefined {
    return has(this.assembly.stitchLines, id) ? this.assembly.stitchLines[id] : undefined
  }

  stitchLines(): readonly StitchLineSchema[] {
    return this.allStitchLines
  }

  bounds(id: string): ComponentBoundsStitchLineSchema | undefined {
    const stitchLine = this.byId(id)
    return isDefined(stitchLine) && narrowers.is.componentBoundsStitchLine(stitchLine) ? stitchLine : undefined
  }

  tPocket(id: string): TPocketStitchLineSchema | undefined {
    const stitchLine = this.byId(id)
    return isDefined(stitchLine) && narrowers.is.tPocketStitchLine(stitchLine) ? stitchLine : undefined
  }

  pocketCluster(id: string): PocketClusterStitchLineSchema | undefined {
    const stitchLine = this.byId(id)
    return isDefined(stitchLine) && narrowers.is.pocketClusterStitchLine(stitchLine) ? stitchLine : undefined
  }

  byOwner(componentId: string): readonly StitchLineSchema[] {
    return this.stitchLinesByOwner.get(componentId) ?? []
  }

  defaultEntry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema> | undefined {
    const stitchLine = this.byId(stitchLineId)
    if (!isDefined(stitchLine)) {
      return undefined
    }
    return this.resolveEntry(stitchLine, this.getTargetComponentId(stitchLine, pocketId))
  }

  entry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema> | undefined {
    const stitchLine = this.byId(stitchLineId)
    if (!isDefined(stitchLine)) {
      return undefined
    }
    return this.resolveEntry(stitchLine, this.getEntryId(stitchLine, pocketId))
  }

  defaultExit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema | undefined {
    const stitchLine = this.byId(stitchLineId)
    if (!isDefined(stitchLine)) {
      return undefined
    }
    const targetId = this.getTargetComponentId(stitchLine, pocketId)
    if (!isDefined(targetId)) {
      return undefined
    }
    const targetSide = this.getFrontAssemblySide(targetId)
    if (!isDefined(targetSide)) {
      return undefined
    }
    const entryId = this.getEntryId(stitchLine, pocketId)
    if (!isDefined(entryId)) {
      return undefined
    }
    let entrySide: FaceNameSchema | undefined
    if (entryId === targetId) {
      entrySide = OptionalStitchLineAccessor.getFaceSide(targetSide, stitchLine.entry.face)
    } else {
      entrySide = this.getFaceAssemblySide(entryId, stitchLine.entry.face)
    }
    if (!isDefined(entrySide)) {
      return undefined
    }
    if (entrySide === targetSide) {
      const exitId = narrowers.is.componentBoundsStitchLine(stitchLine)
        ? this.getTopmostMaterialComponentId(targetId)
        : this.getHostMaterialId(targetId)
      return this.resolveExit(exitId)
    }
    return this.resolveExit(targetId)
  }

  exit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema | undefined {
    const stitchLine = this.byId(stitchLineId)
    if (!isDefined(stitchLine)) {
      return undefined
    }
    return isDefined(stitchLine.exit) ? this.resolveExit(stitchLine.exit.id) : this.defaultExit(stitchLineId, pocketId)
  }

  private getTargetComponentId(stitchLine: StitchLineSchema, pocketId?: string): string | undefined {
    switch (stitchLine.type) {
      case 'component-bounds-stitch-line':
        return OptionalStitchLineAccessor.getOwnerId(stitchLine, this.holes)
      case 't-pocket-stitch-line':
        return stitchLine.target.id
      case 'pocket-cluster-stitch-line':
        return pocketId
    }
  }

  private getEntryId(stitchLine: StitchLineSchema, pocketId?: string): string | undefined {
    if (isDefined(stitchLine.entry.id)) {
      return stitchLine.entry.id
    }
    return this.getTargetComponentId(stitchLine, pocketId)
  }

  private resolveEntry(
    stitchLine: StitchLineSchema,
    entryId: string | undefined,
  ): Required<EntryTargetSchema> | undefined {
    if (!isDefined(entryId) || !isDefined(this.component.byId(entryId))) {
      return undefined
    }
    return {
      type: 'component',
      id: entryId,
      face: stitchLine.entry.face,
    }
  }

  private resolveExit(exitId: string | undefined): ComponentReferenceSchema | undefined {
    if (!isDefined(exitId) || !isDefined(this.component.byId(exitId))) {
      return undefined
    }
    return {
      type: 'component',
      id: exitId,
    }
  }

  private getFrontAssemblySide(componentId: string): FaceNameSchema | undefined {
    const root = this.component.root()
    if (!isDefined(root) || !isDefined(this.component.byId(componentId))) {
      return undefined
    }
    const visited = new Set<string>()
    let currentId = componentId
    let side: FaceNameSchema = 'front'
    while (currentId !== root.id) {
      if (visited.has(currentId)) {
        return undefined
      }
      visited.add(currentId)
      const parent = this.component.parent(currentId)
      if (!isDefined(parent)) {
        return undefined
      }
      const parentFace = this.component.parentFace(currentId)
      if (!isDefined(parentFace)) {
        return undefined
      }
      switch (parentFace) {
        case 'front':
          break
        case 'back':
          side = getOppositeFace(side)
          break
      }
      currentId = parent.id
    }
    return side
  }

  private getFaceAssemblySide(componentId: string, face: FaceNameSchema): FaceNameSchema | undefined {
    const frontSide = this.getFrontAssemblySide(componentId)
    if (!isDefined(frontSide)) {
      return undefined
    }
    return OptionalStitchLineAccessor.getFaceSide(frontSide, face)
  }

  private getTopmostMaterialComponentId(componentId: string): string | undefined {
    let highestId: string | undefined
    for (const component of this.component.ancestors(componentId, true)) {
      if (OptionalStitchLineAccessor.isMaterialComponent(component)) {
        highestId = component.id
      }
    }
    return highestId
  }

  private getHostMaterialId(componentId: string): string | undefined {
    for (const component of this.component.ancestors(componentId)) {
      if (OptionalStitchLineAccessor.isMaterialComponent(component)) {
        return component.id
      }
    }
    return undefined
  }

  private static getOwnerId(
    stitchLine: StitchLineSchema,
    holes: OptionalAccessorSchema<HoleAccessorSchema>,
  ): string | undefined {
    const target = stitchLine.target
    switch (target.type) {
      case 'component':
        return target.id
      case 'hole': {
        const hole = holes.byId(target.id)
        return isDefined(hole) ? hole.target.id : undefined
      }
      case 'component-face':
        return target.id
    }
  }

  private static getFaceSide(frontSide: FaceNameSchema, face: FaceNameSchema): FaceNameSchema {
    switch (face) {
      case 'front':
        return frontSide
      case 'back':
        return getOppositeFace(frontSide)
    }
  }

  private static isMaterialComponent(component: ComponentSchema): boolean {
    return !narrowers.is.panel(component) || component.material
  }
}
