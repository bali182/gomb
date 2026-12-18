import { useCallback, useLayoutEffect, useMemo } from 'react'
import {
  LAYOUT_COMPONENT_BORDER_DASHARRAY,
  STITCH_HOLE_FOOTPRINT_OPACITY,
  STITCH_LINE_LABEL_BACKGROUND_COLOR,
  STITCH_LINE_LABEL_COLOR,
  STROKE_THICKNESS,
} from '../constants/drawing'
import { PocketEditorTabs } from '../constants/editorTabs'
import { getComponentColor } from '../utils/getComponentColor'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { produce } from '../utils/produce'
import { useAssembly } from './useAssembly'
import { useGlobalSettings } from './useGlobalSettings'
import { useProject } from './useProject'
import { useRootPanelFace } from './useRootPanelFace'

import { formatHex8, parse } from 'culori'
import { defaultDrawAreaContext } from '../contexts/drawAreaContextDefaults'
import { getSelectionOpacities, type SelectionOpacitiesSchema } from '../logic/getSelectionOpacities'
import type {
  DrawAreaComponentBackgroundStyleParams,
  DrawAreaComponentStyleParams,
  DrawAreaComponentStyles,
  DrawAreaContextValue,
  DrawAreaHoleStyles,
  DrawAreaLabelStyles,
  DrawAreaMarkerStyles,
  DrawAreaPocketItemStyleParams,
  DrawAreaPocketItemStyles,
  DrawAreaSelectionStyles,
  DrawAreaStitchLineStyles,
} from '../schemas/drawArea'
import { StitchLineSchema } from '../schemas/stitching'
import type { AssemblyItemSchema } from '../schemas/subProject'
import { selection as selectionIds } from '../utils/selection/selection'
import { useAssemblySelection } from './useAssemblySelection'

const markerStyles: DrawAreaMarkerStyles = {
  getColor: produce(undefined),
  getThickness: produce(undefined),
}

type UseEditorDrawAreaParams = {
  isInteractive: boolean
  editorTabs?: Readonly<Partial<Record<string, string>>>
}

export const useAssemblyDrawArea = ({ isInteractive, editorTabs }: UseEditorDrawAreaParams): DrawAreaContextValue => {
  const { project } = useProject()
  const { settings } = useGlobalSettings()
  const { assembly, accessor } = useAssembly()
  const { face, side, setSide } = useRootPanelFace()
  const drawAreaSelection = useAssemblySelection()

  const flipRootPanelFace = useCallback((): void => {
    drawAreaSelection.clearSelection()
    drawAreaSelection.clearHover()
    setSide(side === 'front' ? 'back' : 'front')
  }, [drawAreaSelection, setSide, side])

  const { selected } = drawAreaSelection
  const selectedModel = useMemo<AssemblyItemSchema | undefined>(() => {
    if (!isDefined(selected)) {
      return undefined
    }
    if (selectionIds.is.pocketItemReference(selected)) {
      return selectionIds.resolve.pocketItemReference(accessor, selected)?.[0]
    }
    return selectionIds.resolve.assemblyItem(accessor, selected)
  }, [accessor, selected])
  const { clearSelection, clearHover } = drawAreaSelection

  const isEditingPocketContents = useMemo<boolean>(() => {
    return (
      isInteractive &&
      settings.view.pocketItemsVisible &&
      isDefined(selectedModel) &&
      narrowers.is.pocket(selectedModel) &&
      selectedModel.itemIds.length > 0 &&
      editorTabs?.[selectedModel.id] === PocketEditorTabs.contents
    )
  }, [isInteractive, settings.view.pocketItemsVisible, selectedModel, editorTabs])

  useLayoutEffect(() => {
    if (!isInteractive) {
      clearSelection()
      clearHover()
    }
  }, [isInteractive, clearSelection, clearHover])

  const {
    colorSettings: {
      pocketItemColor,
      leatherColor,
      selectionColor,
      stitchHoleColor,
      stitchLineColor,
      strokeColor,
      threadColor,
    },
    stitchingSettings: { stitchHoleLength, stitchHoleThickness, stitchLineThickness },
  } = project

  const selectionOpacities = useMemo<SelectionOpacitiesSchema>(
    () => getSelectionOpacities(selectedModel, assembly, isEditingPocketContents),
    [selectedModel, assembly, isEditingPocketContents],
  )

  const selectionStyles = useMemo<DrawAreaSelectionStyles>(
    () => ({ getSelectionColor: produce(selectionColor) }),
    [selectionColor],
  )

  const componentStyles = useMemo<DrawAreaComponentStyles>(() => {
    const getBackgroundColor = ({
      component,
      nestingLevel,
      faceIdAboveRoot,
    }: DrawAreaComponentBackgroundStyleParams): string => {
      if (
        narrowers.is.guide(component) ||
        narrowers.is.rootPanelFace(component) ||
        (narrowers.is.pocketCluster(component) && component.children.length === 0)
      ) {
        return 'transparent'
      }
      let color: string | undefined
      if (narrowers.is.rootPanel(component)) {
        if (isDefined(faceIdAboveRoot)) {
          color = accessor.component.rootPanelFace(faceIdAboveRoot).color
        }
      } else {
        color = component.color
      }
      return applyOpacity(
        color ?? getComponentColor(leatherColor, nestingLevel),
        selectionOpacities.components[component.id].fill,
      )
    }

    const getBorderColor = ({ component }: DrawAreaComponentStyleParams): string => {
      return applyOpacity(strokeColor, selectionOpacities.components[component.id].stroke)
    }

    return {
      getBackgroundColor,
      getBorderColor,
      getMaskFillColor: (params) => {
        return getMaskColor(getBackgroundColor(params), 'white')
      },
      getMaskStrokeColor: (params) => {
        return getMaskColor(getBorderColor(params), 'white')
      },
      getBorderThickness: () => {
        return STROKE_THICKNESS
      },
      getBorderDasharray: ({ component }) => {
        if (
          narrowers.is.guide(component) ||
          (narrowers.is.pocketCluster(component) && component.children.length === 0)
        ) {
          return LAYOUT_COMPONENT_BORDER_DASHARRAY
        }
        return undefined
      },
    }
  }, [leatherColor, strokeColor, selectionOpacities, accessor])

  const pocketItemStyles = useMemo<DrawAreaPocketItemStyles>(() => {
    const getBackgroundColor = ({ owner, pocketItem }: DrawAreaPocketItemStyleParams): string => {
      return applyOpacity(pocketItem.color ?? pocketItemColor, selectionOpacities.pocketItems[owner.id].fill)
    }
    const getStrokeColor = ({ owner }: DrawAreaPocketItemStyleParams): string => {
      return applyOpacity(strokeColor, selectionOpacities.pocketItems[owner.id].stroke)
    }

    return {
      getBackgroundColor,
      getStrokeColor,
      getMaskFillColor: (params) => {
        return getMaskColor(getBackgroundColor(params), 'black')
      },
      getMaskStrokeColor: (params) => {
        return getMaskColor(getStrokeColor(params), 'black')
      },
      getStrokeThickness: () => {
        return STROKE_THICKNESS
      },
    }
  }, [pocketItemColor, strokeColor, selectionOpacities])

  const holeStyles = useMemo<DrawAreaHoleStyles>(
    () => ({
      getFillColor: ({ hole }) => {
        return isDefined(selected) && selectionIds.matches.hole(selected, hole.id)
          ? applyOpacity(selectionColor, 0.3)
          : 'transparent'
      },
      getStrokeColor: produce('transparent'),
      getStrokeThickness: () => {
        return STROKE_THICKNESS
      },
    }),
    [selected, selectionColor],
  )

  const stitchLineStyles = useMemo<DrawAreaStitchLineStyles>(() => {
    const getLineColor = (stitchLine: StitchLineSchema): string => {
      return applyOpacity(stitchLineColor, selectionOpacities.stitchLines[stitchLine.id].stroke)
    }
    return {
      getLineColor,
      getStitchHoleFootprintColor: (stitchLine) => {
        const parsed = parse(stitchLineColor)
        if (!isDefined(parsed)) {
          return undefined
        }
        return applyOpacity(
          formatHex8({ ...parsed, alpha: STITCH_HOLE_FOOTPRINT_OPACITY }),
          selectionOpacities.stitchLines[stitchLine.id].stroke,
        )
      },
      getStitchHoleFootprintThickness: (stitchLine) => {
        const length = stitchLine.stitchHoleLength ?? stitchHoleLength
        const thickness = stitchLine.stitchHoleThickness ?? stitchHoleThickness
        return length / Math.SQRT2 + thickness + 0.3 // + 0.3 just for visual clarity
      },
      getLineThickness: (stitchLine) => {
        return stitchLine.stitchLineThickness ?? stitchLineThickness
      },
      getStitchHoleColor: (stitchLine) => {
        return applyOpacity(stitchHoleColor, selectionOpacities.stitchLines[stitchLine.id].stroke)
      },
      getStitchHoleThickness: (stitchLine) => {
        return stitchLine.stitchHoleThickness ?? stitchHoleThickness
      },
      getThreadColor: (stitchLine) => {
        return applyOpacity(threadColor, selectionOpacities.stitchLines[stitchLine.id].stroke)
      },
      getThreadThickness: () => {
        return 0.5
      },
    }
  }, [
    stitchLineColor,
    stitchLineThickness,
    stitchHoleColor,
    stitchHoleThickness,
    stitchHoleLength,
    threadColor,
    selectionOpacities,
  ])

  const labelStyles = useMemo<DrawAreaLabelStyles>(
    () => ({
      getLabelBackgroundColor: produce(STITCH_LINE_LABEL_BACKGROUND_COLOR),
      getLabelColor: produce(STITCH_LINE_LABEL_COLOR),
      getLabelFontFamily: produce('sans-serif'),
      getLabelFontSize: produce(3.2),
    }),
    [],
  )

  const drawAreaContextValue = useMemo<DrawAreaContextValue>(
    () => ({
      rootPanelFaceId: face.id,
      flipRootPanelFace,
      isInteractive,
      isShowingPocketItems: settings.view.pocketItemsVisible,
      selection: drawAreaSelection,
      selectionStyles,
      holeStyles,
      componentStyles,
      pocketItemStyles,
      stitchLineStyles,
      exportTextStyles: defaultDrawAreaContext.exportTextStyles,
      markerStyles,
      exportIdentifiers: defaultDrawAreaContext.exportIdentifiers,
      labelStyles,
    }),
    [
      face.id,
      flipRootPanelFace,
      pocketItemStyles,
      componentStyles,
      drawAreaSelection,
      selectionStyles,
      holeStyles,
      labelStyles,
      stitchLineStyles,
      isInteractive,
      settings.view.pocketItemsVisible,
    ],
  )

  return drawAreaContextValue
}

const applyOpacity = (color: string, opacity: number): string => {
  if (opacity === 0) {
    return 'transparent'
  }
  if (opacity === 1) {
    return color
  }
  const parsed = parse(color)
  if (!isDefined(parsed)) {
    return color
  }
  return formatHex8({ ...parsed, alpha: (parsed.alpha ?? 1) * opacity })
}

const getMaskColor = (color: string | undefined, maskColor: 'black' | 'white'): string | undefined => {
  if (!isDefined(color)) {
    return undefined
  }

  const parsed = parse(color)
  if (!isDefined(parsed)) {
    return undefined
  }

  const channel = maskColor === 'black' ? 0 : 1
  return formatHex8({ mode: 'rgb', r: channel, g: channel, b: channel, alpha: parsed.alpha ?? 1 })
}
