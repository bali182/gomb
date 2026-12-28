import type { BindingFieldTypeSchema, BindingSchema, ModelBindingPathSchema } from '../../schemas/bindings'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type {
  AccessorOwnerSchema,
  BindingAccessorSchema,
  OptionalAccessorSchema,
} from '../../schemas/subProjectAccessors'
import { BaseStrictAccessor } from './BaseStrictAccessor'

export class BindingAccessor extends BaseStrictAccessor implements BindingAccessorSchema {
  constructor(
    private readonly optional: OptionalAccessorSchema<BindingAccessorSchema>,
    owner: AccessorOwnerSchema,
  ) {
    super(owner)
    this.byId = this.byId.bind(this)
    this.byModel = this.byModel.bind(this)
    this.byPath = this.byPath.bind(this)
    this.model = this.model.bind(this)
    this.bindings = this.bindings.bind(this)
  }

  byId(id: string): BindingSchema {
    return this.requireResult(this.optional.byId(id), 'binding')
  }

  byModel(modelId: string): readonly BindingSchema[] {
    return this.optional.byModel(modelId)
  }

  byPath(modelId: string, path: ModelBindingPathSchema): readonly BindingSchema[] {
    return this.optional.byPath(modelId, path)
  }

  model(type: BindingFieldTypeSchema, modelId: string): ModelObjectSchema {
    return this.requireResult(this.optional.model(type, modelId), 'binding field model')
  }

  bindings(): readonly BindingSchema[] {
    return this.optional.bindings()
  }
}
