import { useCallback, useMemo, useState } from 'react'

import type { AssemblySelectionContextValue } from '../contexts/AssemblySelectionContext'
import type { AssemblyAccessorSchema } from '../schemas/accessors'
import type { HasTypeSchema } from '../schemas/common'
import type { AssemblyItemSchema } from '../schemas/subProject'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { useAssembly } from './useAssembly'

type ComponentSelectionSchema = HasTypeSchema<'component'> & { componentId: string }
type StitchLineSelectionSchema = HasTypeSchema<'stitch-line'> & { stitchLineId: string }
type HoleSelectionSchema = HasTypeSchema<'hole'> & { holeId: string }
type PocketOpeningSelectionSchema = HasTypeSchema<'pocket-opening'> & { openingId: string }
type PocketItemSelectionSchema = HasTypeSchema<'pocket-item'> & { itemId: string }
type BindingSelectionSchema = HasTypeSchema<'binding'> & { bindingId: string }

type SelectionSchema =
  | PocketItemSelectionSchema
  | BindingSelectionSchema
  | ComponentSelectionSchema
  | StitchLineSelectionSchema
  | HoleSelectionSchema
  | PocketOpeningSelectionSchema

export const useAssemblySelection = (): AssemblySelectionContextValue => {
  const { accessor } = useAssembly()
  const [selectionInternal, setSelectionInternal] = useState<SelectionSchema | undefined>()
  const [hoveredInternal, setHoveredInternal] = useState<SelectionSchema | undefined>()

  const selected = useMemo<AssemblyItemSchema | undefined>(() => {
    return getModelObject(selectionInternal, accessor)
  }, [selectionInternal, accessor])

  const hovered = useMemo<AssemblyItemSchema | undefined>(() => {
    return getModelObject(hoveredInternal, accessor)
  }, [hoveredInternal, accessor])

  const select = useCallback((model: AssemblyItemSchema): void => {
    setSelectionInternal(getSelectionSchema(model))
  }, [])

  const hover = useCallback((model: AssemblyItemSchema): void => {
    setHoveredInternal(getSelectionSchema(model))
  }, [])

  const clearSelection = useCallback((): void => {
    setSelectionInternal(undefined)
  }, [])

  const clearHover = useCallback((): void => {
    setHoveredInternal(undefined)
  }, [])

  const isSelected = useCallback(
    (model: AssemblyItemSchema): boolean => {
      return isDefined(selected) && selected.type === model.type && selected.id === model.id
    },
    [selected],
  )

  const isHovered = useCallback(
    (model: AssemblyItemSchema): boolean => {
      return isDefined(hovered) && hovered.type === model.type && hovered.id === model.id
    },
    [hovered],
  )

  return useMemo<AssemblySelectionContextValue>(
    () => ({
      selected,
      hovered,
      select,
      hover,
      clearSelection,
      clearHover,
      isSelected,
      isHovered,
    }),
    [hovered, selected, clearHover, clearSelection, hover, isHovered, isSelected, select],
  )
}

const getSelectionSchema = (model: AssemblyItemSchema): SelectionSchema | undefined => {
  if (narrowers.is.component(model)) {
    return { type: 'component', componentId: model.id }
  }
  if (narrowers.is.stitchLine(model)) {
    return { type: 'stitch-line', stitchLineId: model.id }
  }
  if (narrowers.is.hole(model)) {
    return { type: 'hole', holeId: model.id }
  }
  if (narrowers.is.pocketOpening(model)) {
    return { type: 'pocket-opening', openingId: model.id }
  }
  if (narrowers.is.pocketItem(model)) {
    return { type: 'pocket-item', itemId: model.id }
  }
  if (narrowers.is.binding(model)) {
    return { type: 'binding', bindingId: model.id }
  }
  return undefined
}

const getModelObject = (
  selection: SelectionSchema | undefined,
  accessor: AssemblyAccessorSchema,
): AssemblyItemSchema | undefined => {
  if (!isDefined(selection)) {
    return undefined
  }

  const optional = accessor.optional

  switch (selection.type) {
    case 'pocket-item':
      return optional.pocketItem.byId(selection.itemId)
    case 'binding':
      return optional.binding.byId(selection.bindingId)
    case 'component':
      return optional.component.byId(selection.componentId)
    case 'stitch-line':
      return optional.stitchLine.byId(selection.stitchLineId)
    case 'hole':
      return optional.hole.byId(selection.holeId)
    case 'pocket-opening':
      return optional.pocketOpening.byId(selection.openingId)
  }
}
