import { PocketEditorTabs } from '../constants/editorTabs'
import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { PocketSchema } from '../schemas/components'
import type { SelectionIdSchema } from '../schemas/selectionId'
import type { StitchLineSchema } from '../schemas/stitching'
import type { AssemblyItemSchema } from '../schemas/subProject'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { selection as selectionIds } from '../utils/selection/selection'
import {
  normalizeStitchLineEntryAndExit,
  type NormalizedStitchLineEntryAndExit,
} from './stitching/stitchLineComponentValidation'

type StrokeOpacitySchema = { stroke: number }
type FillOpacitySchema = { fill: number }
type CombinedOpacitySchema = StrokeOpacitySchema & FillOpacitySchema

export type SelectionOpacitiesSchema = {
  components: Record<string, CombinedOpacitySchema>
  pocketItems: Record<string, Record<string, CombinedOpacitySchema>>
  stitchLines: Record<string, StrokeOpacitySchema>
}

type ResolvedOpacitySelection = {
  item: AssemblyItemSchema
  referenceItemId?: string
}

type GetSelectionOpacitiesParams = {
  selected: SelectionIdSchema | undefined
  accessor: AssemblyAccessorSchema
  editorTabs: Readonly<Partial<Record<string, string>>> | undefined
  isInteractive: boolean
  isShowingPocketItems: boolean
}

export const getSelectionOpacities = ({
  selected,
  accessor,
  editorTabs,
  isInteractive,
  isShowingPocketItems,
}: GetSelectionOpacitiesParams): SelectionOpacitiesSchema => {
  const resolvedSelection = resolveOpacitySelection({ accessor, selected })
  const selection = resolvedSelection?.item
  const relatedComponentIds = getRelatedComponentIds({ selection, accessor })
  const shouldDim = shouldDimDrawing({ selection, relatedComponentIds, accessor })

  return {
    components: getComponentOpacities({
      accessor,
      selection,
      relatedComponentIds,
      shouldDim,
      editorTabs,
      isInteractive,
      isShowingPocketItems,
    }),
    pocketItems: getPocketItemOpacities({
      accessor,
      resolvedSelection,
      relatedComponentIds,
      shouldDim,
    }),
    stitchLines: getStitchLineOpacities({
      accessor,
      selection,
      relatedComponentIds,
      shouldDim,
    }),
  }
}

type ResolveOpacitySelectionParams = {
  accessor: AssemblyAccessorSchema
  selected: SelectionIdSchema | undefined
}

const resolveOpacitySelection = ({
  accessor,
  selected,
}: ResolveOpacitySelectionParams): ResolvedOpacitySelection | undefined => {
  if (!isDefined(selected)) {
    return undefined
  }
  if (selectionIds.is.pocketItemReference(selected)) {
    const reference = selectionIds.resolve.pocketItemReference(accessor, selected)
    if (!isDefined(reference)) {
      return undefined
    }
    const [pocket, item] = reference
    return { item: pocket, referenceItemId: item.id }
  }

  const item = selectionIds.resolve.assemblyItem(accessor, selected)
  return isDefined(item) ? { item } : undefined
}

type ShouldDimDrawingParams = {
  selection: AssemblyItemSchema | undefined
  relatedComponentIds: ReadonlySet<string>
  accessor: AssemblyAccessorSchema
}

const shouldDimDrawing = ({ selection, relatedComponentIds, accessor }: ShouldDimDrawingParams): boolean => {
  if (!isDefined(selection) || narrowers.is.binding(selection)) {
    return false
  }
  if (narrowers.is.pocketOpening(selection)) {
    return relatedComponentIds.size > 0
  }
  if (narrowers.is.pocketItem(selection)) {
    return accessor.component.pockets().some((pocket) => pocket.itemIds.includes(selection.id))
  }
  return true
}

type GetComponentOpacitiesParams = {
  accessor: AssemblyAccessorSchema
  selection: AssemblyItemSchema | undefined
  relatedComponentIds: ReadonlySet<string>
  shouldDim: boolean
  editorTabs: Readonly<Partial<Record<string, string>>> | undefined
  isInteractive: boolean
  isShowingPocketItems: boolean
}

const getComponentOpacities = ({
  accessor,
  selection,
  relatedComponentIds,
  shouldDim,
  editorTabs,
  isInteractive,
  isShowingPocketItems,
}: GetComponentOpacitiesParams): Record<string, CombinedOpacitySchema> => {
  const contentsPocketId =
    isInteractive &&
    isShowingPocketItems &&
    isDefined(selection) &&
    narrowers.is.pocket(selection) &&
    editorTabs?.[selection.id] === PocketEditorTabs.contents &&
    selection.itemIds.length > 0
      ? selection.id
      : undefined

  return Object.fromEntries(
    accessor.component.components().map((component): [string, CombinedOpacitySchema] => {
      const isActive = !shouldDim || relatedComponentIds.has(component.id)
      const fill = isActive ? ACTIVE_COMPONENT_FILL_OPACITY : INACTIVE_COMPONENT_FILL_OPACITY
      return [
        component.id,
        {
          fill: component.id === contentsPocketId ? EDITING_POCKET_CONTENTS_FILL_OPACITY : fill,
          stroke: isActive ? ACTIVE_COMPONENT_STROKE_OPACITY : INACTIVE_COMPONENT_STROKE_OPACITY,
        },
      ]
    }),
  )
}

type GetPocketItemOpacitiesParams = {
  accessor: AssemblyAccessorSchema
  resolvedSelection: ResolvedOpacitySelection | undefined
  relatedComponentIds: ReadonlySet<string>
  shouldDim: boolean
}

const getPocketItemOpacities = ({
  accessor,
  resolvedSelection,
  relatedComponentIds,
  shouldDim,
}: GetPocketItemOpacitiesParams): Record<string, Record<string, CombinedOpacitySchema>> =>
  Object.fromEntries(
    accessor.component.pockets().map((pocket): [string, Record<string, CombinedOpacitySchema>] => [
      pocket.id,
      getPocketItemOpacitiesForPocket({
        pocket,
        resolvedSelection,
        shouldDim,
        isRelated: relatedComponentIds.has(pocket.id),
      }),
    ]),
  )

type GetPocketItemOpacitiesForPocketParams = {
  pocket: PocketSchema
  resolvedSelection: ResolvedOpacitySelection | undefined
  shouldDim: boolean
  isRelated: boolean
}

const getPocketItemOpacitiesForPocket = ({
  pocket,
  resolvedSelection,
  shouldDim,
  isRelated,
}: GetPocketItemOpacitiesForPocketParams): Record<string, CombinedOpacitySchema> => {
  const { item, referenceItemId } = resolvedSelection ?? {}
  const selectedItemId = referenceItemId ?? (isDefined(item) && narrowers.is.pocketItem(item) ? item.id : undefined)
  const canHighlightSelectedItem = !isDefined(referenceItemId) || item?.id === pocket.id
  const isRelatedPocket =
    isRelated && isDefined(item) && (narrowers.is.component(item) || narrowers.is.pocketOpening(item))

  return Object.fromEntries(
    pocket.itemIds.map((itemId): [string, CombinedOpacitySchema] => {
      const isActive =
        !shouldDim ||
        (isDefined(selectedItemId) ? canHighlightSelectedItem && itemId === selectedItemId : isRelatedPocket)
      return [
        itemId,
        {
          fill: isActive ? ACTIVE_POCKET_ITEM_FILL_OPACITY : INACTIVE_POCKET_ITEM_FILL_OPACITY,
          stroke: isActive ? ACTIVE_POCKET_ITEM_STROKE_OPACITY : INACTIVE_POCKET_ITEM_STROKE_OPACITY,
        },
      ]
    }),
  )
}

type GetStitchLineOpacitiesParams = {
  accessor: AssemblyAccessorSchema
  selection: AssemblyItemSchema | undefined
  relatedComponentIds: ReadonlySet<string>
  shouldDim: boolean
}

const getStitchLineOpacities = ({
  accessor,
  selection,
  relatedComponentIds,
  shouldDim,
}: GetStitchLineOpacitiesParams): Record<string, StrokeOpacitySchema> =>
  Object.fromEntries(
    accessor.stitchLine.stitchLines().map((stitchLine): [string, StrokeOpacitySchema] => {
      const isActive =
        !shouldDim ||
        (isDefined(selection) && isRelatedStitchLine({ stitchLine, selection, relatedComponentIds, accessor }))
      return [stitchLine.id, { stroke: isActive ? ACTIVE_STITCH_LINE_OPACITY : INACTIVE_STITCH_LINE_OPACITY }]
    }),
  )

type GetRelatedComponentIdsParams = {
  selection: AssemblyItemSchema | undefined
  accessor: AssemblyAccessorSchema
}

const getRelatedComponentIds = ({ selection, accessor }: GetRelatedComponentIdsParams): ReadonlySet<string> => {
  if (!isDefined(selection)) {
    return new Set<string>()
  }
  switch (selection.type) {
    case 'pocket-item':
    case 'equal-binding':
      return new Set<string>()
    case 'straight':
    case 'slanted':
    case 'recessed':
    case 'optical-illusion':
      return new Set(
        accessor.component
          .pockets()
          .filter((pocket) => pocket.openingId === selection.id)
          .map((pocket) => pocket.id),
      )
    case 'root-panel-face':
      return new Set([selection.id, accessor.component.rootPanel().id])
    case 'root-panel':
    case 'panel':
    case 'front-pocket':
    case 't-pocket':
      return new Set([selection.id])
    case 'guide':
    case 'pocket-cluster':
      return new Set(accessor.component.descendantIds(selection.id, true))
    case 'hole':
      return new Set([selection.componentId])
    case 'component-bounds-stitch-line':
    case 't-pocket-stitch-line': {
      return getStitchLineEntryAndExitComponentIds({ stitchLine: selection, accessor })
    }
  }
}

type IsRelatedStitchLineParams = {
  stitchLine: StitchLineSchema
  selection: AssemblyItemSchema
  relatedComponentIds: ReadonlySet<string>
  accessor: AssemblyAccessorSchema
}

const isRelatedStitchLine = ({
  stitchLine,
  selection,
  relatedComponentIds,
  accessor,
}: IsRelatedStitchLineParams): boolean => {
  if (narrowers.is.stitchLine(selection)) {
    return selection.id === stitchLine.id
  }
  if (narrowers.is.hole(selection)) {
    return stitchLine.targetType === 'hole' && stitchLine.targetId === selection.id
  }
  if ([...getStitchLineEntryAndExitComponentIds({ stitchLine, accessor })].some((id) => relatedComponentIds.has(id))) {
    return true
  }
  if (stitchLine.targetType === 'component') {
    return relatedComponentIds.has(stitchLine.targetId)
  }
  const ownerId = accessor.optional.hole.byId(stitchLine.targetId)?.componentId
  return isDefined(ownerId) && relatedComponentIds.has(ownerId)
}

type GetStitchLineEntryAndExitComponentIdsParams = {
  stitchLine: StitchLineSchema
  accessor: AssemblyAccessorSchema
}

const getStitchLineEntryAndExitComponentIds = ({
  stitchLine,
  accessor,
}: GetStitchLineEntryAndExitComponentIdsParams): Set<string> => {
  if (narrowers.is.tPocketStitchLine(stitchLine)) {
    const cluster = accessor.optional.stitchLine.ownerPocketCluster(stitchLine.id)
    if (isDefined(cluster) && cluster.id === stitchLine.targetId) {
      const ids = accessor.component
        .children(cluster.id)
        .filter(narrowers.is.tPocket)
        .flatMap((pocket) => {
          const entryAndExit = normalizeStitchLineEntryAndExit(stitchLine.id, accessor, pocket.id)
          return [...getEntryAndExitComponentIds({ entryAndExit, accessor })]
        })
      return new Set(ids)
    }
  }
  const entryAndExit = normalizeStitchLineEntryAndExit(stitchLine.id, accessor)
  return getEntryAndExitComponentIds({ entryAndExit, accessor })
}

type GetEntryAndExitComponentIdsParams = {
  entryAndExit: NormalizedStitchLineEntryAndExit | undefined
  accessor: AssemblyAccessorSchema
}

const getEntryAndExitComponentIds = ({ entryAndExit, accessor }: GetEntryAndExitComponentIdsParams): Set<string> => {
  if (!isDefined(entryAndExit)) {
    return new Set<string>()
  }
  const { entryComponent, exitComponent } = entryAndExit
  const ids = new Set([entryComponent.id, exitComponent.id])
  if (narrowers.is.rootPanelFace(entryComponent) || narrowers.is.rootPanelFace(exitComponent)) {
    ids.add(accessor.component.rootPanel().id)
  }
  return ids
}

const ACTIVE_COMPONENT_FILL_OPACITY = 1
const ACTIVE_COMPONENT_STROKE_OPACITY = 1
const INACTIVE_COMPONENT_FILL_OPACITY = 0.0
const INACTIVE_COMPONENT_STROKE_OPACITY = 0.3

const ACTIVE_POCKET_ITEM_FILL_OPACITY = 1
const ACTIVE_POCKET_ITEM_STROKE_OPACITY = 1
const INACTIVE_POCKET_ITEM_FILL_OPACITY = 0.0
const INACTIVE_POCKET_ITEM_STROKE_OPACITY = 0.3

const ACTIVE_STITCH_LINE_OPACITY = 1
const INACTIVE_STITCH_LINE_OPACITY = 0.3

const EDITING_POCKET_CONTENTS_FILL_OPACITY = 0.4
