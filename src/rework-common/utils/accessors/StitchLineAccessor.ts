import type { ComponentReferenceSchema, EntryTargetSchema } from '../../schemas/common'
import type {
  ComponentBoundsStitchLineSchema,
  PocketClusterStitchLineSchema,
  StitchLineSchema,
  TPocketStitchLineSchema,
} from '../../schemas/stitching'
import type {
  AccessorOwnerSchema,
  OptionalAccessorSchema,
  StitchLineAccessorSchema,
} from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class StitchLineAccessor extends BaseStrictAccessor implements StitchLineAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<StitchLineAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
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
    return this.optional.names()
  }

  byId(id: string): StitchLineSchema {
    return this.requireResult(this.optional.byId(id), 'stitch line')
  }

  stitchLines(): readonly StitchLineSchema[] {
    return this.optional.stitchLines()
  }

  bounds(id: string): ComponentBoundsStitchLineSchema {
    return this.requireResult(this.optional.bounds(id), 'component bounds stitch line')
  }

  tPocket(id: string): TPocketStitchLineSchema {
    return this.requireResult(this.optional.tPocket(id), 't-pocket stitch line')
  }

  pocketCluster(id: string): PocketClusterStitchLineSchema {
    return this.requireResult(this.optional.pocketCluster(id), 'pocket cluster stitch line')
  }

  byOwner(componentId: string): readonly StitchLineSchema[] {
    return this.optional.byOwner(componentId)
  }

  defaultEntry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema> {
    return this.requireResult(this.optional.defaultEntry(stitchLineId, pocketId), 'default entry component')
  }

  entry(stitchLineId: string, pocketId?: string): Required<EntryTargetSchema> {
    return this.requireResult(this.optional.entry(stitchLineId, pocketId), 'entry component')
  }

  defaultExit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema {
    return this.requireResult(this.optional.defaultExit(stitchLineId, pocketId), 'default exit component')
  }

  exit(stitchLineId: string, pocketId?: string): ComponentReferenceSchema {
    return this.requireResult(this.optional.exit(stitchLineId, pocketId), 'exit component')
  }
}
