import type { AnchoredPlacementSchema, HorizontalPlacementSchema, VerticalPlacementSchema } from './schemas/placements'

export const defaultHorizontalPlacement: Required<HorizontalPlacementSchema> = {
  type: 'horizontal-placement',
  anchor: 'middle',
}

export const defaultVerticalPlacement: Required<VerticalPlacementSchema> = {
  type: 'vertical-placement',
  anchor: 'middle',
}

export const defaultAnchoredPlacement: Required<AnchoredPlacementSchema> = {
  type: 'anchored-placement',
  xAnchor: 'middle',
  yAnchor: 'middle',
  xOffset: 0,
  yOffset: 0,
}
