export type UninitializedSchema = {
  type: 'uninitialized'
}

export type LoadingSchema = {
  type: 'loading'
}

export type LoadedSchema<T> = {
  type: 'loaded'
  data: T
}

export type LoadingWithValueSchema<T> = {
  type: 'loading-with-value'
  data: T
}

export type LoadingFailedSchema<E = unknown> = {
  type: 'failed'
  error?: E
}

export type LoadingFailedWithValueSchema<T, E = unknown> = {
  type: 'failed-with-value'
  data: T
  error?: E
}

export type LoadableWithValueSchema<T, E = unknown> =
  | LoadingWithValueSchema<T>
  | LoadedSchema<T>
  | LoadingFailedWithValueSchema<T, E>

export type LoadableWithErrorSchema<T, E> = LoadingFailedSchema<E> | LoadingFailedWithValueSchema<T, E>

export type LoadableSchema<T, E = unknown> =
  | UninitializedSchema
  | LoadingSchema
  | LoadingFailedSchema<E>
  | LoadingWithValueSchema<T>
  | LoadedSchema<T>
  | LoadingFailedWithValueSchema<T, E>
