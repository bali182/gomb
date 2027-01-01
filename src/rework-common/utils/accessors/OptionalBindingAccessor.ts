import type { BindingFieldTypeSchema, BindingSchema, ModelBindingPathSchema } from '../../schemas/bindings'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type {
  BindingAccessorSchema,
  ComponentAccessorSchema,
  HoleAccessorSchema,
  OptionalAccessorSchema,
  PocketItemAccessorSchema,
  PocketOpeningAccessorSchema,
  StitchLineAccessorSchema,
} from '../../schemas/subProjectAccessors'
import type { AssemblySchema } from '../../schemas/subProjects'
import { has } from '../has'
import { isDefined } from '../isDefined'
import { narrowers } from '../narrowers'

export class OptionalBindingAccessor implements OptionalAccessorSchema<BindingAccessorSchema> {
  private readonly allBindings: BindingSchema[]
  private readonly bindingsByModel = new Map<string, BindingSchema[]>()
  private readonly bindingsByPath = new Map<string, Map<ModelBindingPathSchema, BindingSchema[]>>()

  constructor(
    private readonly assembly: AssemblySchema,
    private readonly component: OptionalAccessorSchema<ComponentAccessorSchema>,
    private readonly hole: OptionalAccessorSchema<HoleAccessorSchema>,
    private readonly stitchLine: OptionalAccessorSchema<StitchLineAccessorSchema>,
    private readonly pocketItem: OptionalAccessorSchema<PocketItemAccessorSchema>,
    private readonly pocketOpening: OptionalAccessorSchema<PocketOpeningAccessorSchema>,
  ) {
    this.allBindings = Object.values(assembly.bindings)
    for (const binding of this.allBindings) {
      for (const field of binding.fields) {
        const bindingsByModel = this.bindingsByModel.get(field.modelId) ?? []
        if (!bindingsByModel.includes(binding)) {
          bindingsByModel.push(binding)
        }
        this.bindingsByModel.set(field.modelId, bindingsByModel)

        const bindingsByPath = this.bindingsByPath.get(field.modelId) ?? new Map()
        const bindings = bindingsByPath.get(field.path) ?? []
        if (!bindings.includes(binding)) {
          bindings.push(binding)
        }
        bindingsByPath.set(field.path, bindings)
        this.bindingsByPath.set(field.modelId, bindingsByPath)
      }
    }
    this.byId = this.byId.bind(this)
    this.byModel = this.byModel.bind(this)
    this.byPath = this.byPath.bind(this)
    this.model = this.model.bind(this)
    this.bindings = this.bindings.bind(this)
  }

  byId(id: string): BindingSchema | undefined {
    return has(this.assembly.bindings, id) ? this.assembly.bindings[id] : undefined
  }

  byModel(modelId: string): readonly BindingSchema[] {
    return this.bindingsByModel.get(modelId) ?? []
  }

  byPath(modelId: string, path: ModelBindingPathSchema): readonly BindingSchema[] {
    return this.bindingsByPath.get(modelId)?.get(path) ?? []
  }

  model(type: BindingFieldTypeSchema, modelId: string): ModelObjectSchema | undefined {
    switch (type) {
      case 'pocket-item-binding-field':
        return this.pocketItem.byId(modelId)
      case 'hole-binding-field':
        return this.hole.byId(modelId)
      case 'panel-binding-field':
        return this.component.panel(modelId)
      case 'front-pocket-binding-field':
        return this.component.frontPocket(modelId)
      case 't-pocket-binding-field':
        return this.component.tPocket(modelId)
      case 'recessed-binding-field': {
        const opening = this.pocketOpening.byId(modelId)
        return isDefined(opening) && narrowers.is.recessedPocketOpening(opening) ? opening : undefined
      }
      case 'slanted-binding-field': {
        const opening = this.pocketOpening.byId(modelId)
        return isDefined(opening) && narrowers.is.slantedPocketOpening(opening) ? opening : undefined
      }
      case 'optical-illusion-binding-field': {
        const opening = this.pocketOpening.byId(modelId)
        return isDefined(opening) && narrowers.is.opticalIllusionPocketOpening(opening) ? opening : undefined
      }
      case 'component-bounds-stitch-line-binding-field':
        return this.stitchLine.bounds(modelId)
      case 't-pocket-stitch-line-binding-field':
        return this.stitchLine.tPocket(modelId)
      case 'pocket-cluster-stitch-line-binding-field':
        return this.stitchLine.pocketCluster(modelId)
    }
  }

  bindings(): readonly BindingSchema[] {
    return this.allBindings
  }
}
