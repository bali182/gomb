import 'react'
import type { SelectionIdSchema } from './common/schemas/selectionId'

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface DOMAttributes<T> {
    'data-tree-selection-id'?: SelectionIdSchema
    'data-tree-draw-area-selection-id'?: SelectionIdSchema
  }
}
