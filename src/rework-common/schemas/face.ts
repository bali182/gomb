import { HasChildrenSchema, HasColorSchema, HasComponentLayoutSchema } from './common'

export type ComponentFaceSchema = HasComponentLayoutSchema & HasChildrenSchema & HasColorSchema

export type HasFrontFaceSchema = {
  front: ComponentFaceSchema
}

export type HasBackFaceSchema = {
  back?: ComponentFaceSchema
}
