import {
  LoadableSchema,
  LoadableWithErrorSchema,
  LoadableWithValueSchema,
  LoadedSchema,
  LoadingFailedSchema,
  LoadingFailedWithValueSchema,
  LoadingSchema,
  LoadingWithValueSchema,
  UninitializedSchema,
} from './schemas/loadable'

function hasValue<T, E>(loadable: LoadableSchema<T, E>): loadable is LoadableWithValueSchema<T, E> {
  return loadable.type === 'loaded' || loadable.type === 'loading-with-value' || loadable.type === 'failed-with-value'
}

function hasError<T, E>(loadable: LoadableSchema<T, E>): loadable is LoadableWithErrorSchema<T, E> {
  return loadable.type === 'failed' || loadable.type === 'failed-with-value'
}

function isSettled<T, E>(loadable: LoadableSchema<T, E>): boolean {
  return (
    loadable.type === 'uninitialized' ||
    loadable.type === 'loaded' ||
    loadable.type === 'failed' ||
    loadable.type === 'failed-with-value'
  )
}

function get<T, E = unknown>(loadable: LoadableSchema<T, E>): T | undefined
function get<T, F, E = unknown>(loadable: LoadableSchema<T, E>, fallback: F): T | F
function get<T, F, E = unknown>(loadable: LoadableSchema<T, E>, fallback?: F): T | F | undefined {
  return hasValue(loadable) ? loadable.data : fallback
}

const map = <T, E, R>(loadable: LoadableSchema<T, E>, transform: (data: T) => R): LoadableSchema<R, E> => {
  switch (loadable.type) {
    case 'uninitialized':
    case 'loading':
    case 'failed':
      return loadable
    case 'loading-with-value':
      return Loadable.loadingWith(transform(loadable.data))
    case 'failed-with-value':
      return Loadable.failedWith(transform(loadable.data), loadable.error)
    case 'loaded':
      return Loadable.loaded(transform(loadable.data))
  }
}

export const Loadable = {
  // Factories
  uninitialized: (): UninitializedSchema => {
    return { type: 'uninitialized' }
  },
  loading: (): LoadingSchema => {
    return { type: 'loading' }
  },
  loadingWith: <T>(data: T): LoadingWithValueSchema<T> => {
    return { type: 'loading-with-value', data }
  },
  failed: <E = unknown>(error?: E): LoadingFailedSchema<E> => {
    return { type: 'failed', error }
  },
  failedWith: <T, E = unknown>(data: T, error?: E): LoadingFailedWithValueSchema<T, E> => {
    return { type: 'failed-with-value', data, error }
  },
  loaded: <T>(data: T): LoadedSchema<T> => {
    return { type: 'loaded', data }
  },

  // Functional utilities
  get,
  hasError,
  hasValue,
  isSettled,
  map,
}
