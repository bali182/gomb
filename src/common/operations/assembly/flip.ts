import type { AnchorSchema, FlipAxisSchema, HasCornerRadiusSchema, HasStretchSchema } from '../../schemas/common'
import type {
  ComponentSchema,
  FrontPocketSchema,
  GuideSchema,
  PanelSchema,
  PocketClusterSchema,
  PocketOrientationSchema,
  RootPanelFaceSchema,
} from '../../schemas/components'
import type { HoleSchema } from '../../schemas/hole'
import type {
  BaseAssemblyOperationParamsSchema,
  FlipOperationResultSchema,
  FlipParamsSchema,
} from '../../schemas/operations'
import type { ComponentBoundsStitchLineSchema, StitchLineSchema } from '../../schemas/stitching'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'

export const flip = (
  { assembly }: BaseAssemblyOperationParamsSchema,
  { model, axis }: FlipParamsSchema,
): FlipOperationResultSchema => {
  // TODO: Return IDs for flipped components, holes and stitch lines.
  const accessor = accessors.assembly(assembly)
  switch (model.type) {
    case 'pocket-item':
    case 'straight':
    case 'slanted':
    case 'recessed':
    case 'optical-illusion':
      return { assembly }
    case 'root-panel':
      return { assembly }
    case 'root-panel-face':
      return { assembly: flipComponentSubtree(assembly, accessor.component.rootPanelFace(model.id), axis) }
    case 'guide':
      return { assembly: flipComponentSubtree(assembly, accessor.component.guide(model.id), axis) }
    case 'panel':
      return { assembly: flipComponentSubtree(assembly, accessor.component.panel(model.id), axis) }
    case 'pocket-cluster':
      return { assembly: flipComponentSubtree(assembly, accessor.component.pocketCluster(model.id), axis) }
    case 'front-pocket':
      return { assembly: flipComponentSubtree(assembly, accessor.component.frontPocket(model.id), axis) }
    case 't-pocket':
      return { assembly: flipComponentSubtree(assembly, accessor.component.tPocket(model.id), axis) }
    case 'hole': {
      const hole = accessor.hole.byId(model.id)
      const flipped = flipHole(hole, axis)
      return {
        assembly: {
          ...assembly,
          holes: assembly.holes.map((candidate) => (candidate.id === hole.id ? flipped : candidate)),
          stitchLines: assembly.stitchLines.map((stitchLine) =>
            stitchLine.targetType === 'hole' && stitchLine.targetId === hole.id
              ? flipStitchLine(stitchLine, assembly, axis)
              : stitchLine,
          ),
        },
      }
    }
    case 'component-bounds-stitch-line': {
      const stitchLine = accessor.stitchLine.bounds(model.id)
      return {
        assembly: {
          ...assembly,
          stitchLines: assembly.stitchLines.map((candidate) =>
            candidate === stitchLine ? flipStitchLine(candidate, assembly, axis) : candidate,
          ),
        },
      }
    }
    case 't-pocket-stitch-line': {
      const stitchLine = accessor.stitchLine.tPocket(model.id)
      const flipped = flipStitchLine(stitchLine, assembly, axis)
      if (flipped === stitchLine) {
        return { assembly }
      }
      return {
        assembly: {
          ...assembly,
          stitchLines: assembly.stitchLines.map((candidate) => (candidate === stitchLine ? flipped : candidate)),
        },
      }
    }
  }
}

/** Uses the flattened descendants once, then flips owned holes and their referenced stitch lines. */
const flipComponentSubtree = (
  assembly: AssemblySchema,
  component: ComponentSchema,
  axis: FlipAxisSchema,
): AssemblySchema => {
  const accessor = accessors.assembly(assembly)
  const componentIds = new Set(accessor.component.descendantIds(component.id, true))
  const components = { ...assembly.components }
  for (const componentId of componentIds) {
    components[componentId] = flipComponent(accessor.component.byId(componentId), assembly, axis, componentIds)
  }
  const holeIds = new Set(assembly.holes.filter((hole) => componentIds.has(hole.componentId)).map((hole) => hole.id))
  const holes = assembly.holes.map((hole) => (holeIds.has(hole.id) ? flipHole(hole, axis) : hole))
  const stitchLines = assembly.stitchLines.map((stitchLine) => {
    const isIncluded =
      stitchLine.targetType === 'component' ? componentIds.has(stitchLine.targetId) : holeIds.has(stitchLine.targetId)
    return isIncluded ? flipStitchLine(stitchLine, assembly, axis) : stitchLine
  })
  return { ...assembly, components, holes, stitchLines }
}

const flipComponent = (
  component: ComponentSchema,
  assembly: AssemblySchema,
  axis: FlipAxisSchema,
  flippedComponentIds: ReadonlySet<string>,
): ComponentSchema => {
  const accessor = accessors.assembly(assembly)
  switch (component.type) {
    case 'root-panel':
      return component
    case 'root-panel-face': {
      const flipped: RootPanelFaceSchema = {
        ...component,
        children: flipChildOrder(component, axis),
        mainAxisAnchor:
          component.layoutOrientation === axis ? flipAnchor(component.mainAxisAnchor) : component.mainAxisAnchor,
      }
      return flipped
    }
    case 'panel': {
      const flipped: PanelSchema = {
        ...component,
        ...flipCornerRadii(component, axis),
        ...flipStretch(component, axis),
        children: flipChildOrder(component, axis),
        mainAxisAnchor:
          component.layoutOrientation === axis ? flipAnchor(component.mainAxisAnchor) : component.mainAxisAnchor,
        offAxisAnchor: flipOffAxisAnchor(component, assembly, axis, flippedComponentIds),
      }
      return flipped
    }
    case 'guide': {
      const flipped: GuideSchema = {
        ...component,
        ...flipCornerRadii(component, axis),
        ...flipStretch(component, axis),
        children: flipChildOrder(component, axis),
        mainAxisAnchor:
          component.layoutOrientation === axis ? flipAnchor(component.mainAxisAnchor) : component.mainAxisAnchor,
        xAnchor: axis === 'horizontal' ? flipAnchor(component.xAnchor) : component.xAnchor,
        yAnchor: axis === 'vertical' ? flipAnchor(component.yAnchor) : component.yAnchor,
        xOffset: axis === 'horizontal' && component.xAnchor === 'middle' ? -component.xOffset : component.xOffset,
        yOffset: axis === 'vertical' && component.yAnchor === 'middle' ? -component.yOffset : component.yOffset,
      }
      return flipped
    }
    case 'pocket-cluster': {
      const flipped: PocketClusterSchema = {
        ...component,
        ...flipCornerRadii(component, axis),
        ...flipStretch(component, axis),
        orientation: flipOrientation(component.orientation, axis),
        offAxisAnchor: flipOffAxisAnchor(component, assembly, axis, flippedComponentIds),
      }
      return flipped
    }
    case 'front-pocket': {
      const cluster = narrowers.assert.pocketCluster(accessor.component.parent(component.id))
      const flipped: FrontPocketSchema = {
        ...component,
        ...flipCornerRadii(component, axis),
        children: flipChildOrder(component, axis),
        mainAxisAnchor:
          component.layoutOrientation === axis ? flipAnchor(component.mainAxisAnchor) : component.mainAxisAnchor,
        itemCrossAxisOffset: isCrossAxisFlip(cluster.orientation, axis)
          ? 0 - component.itemCrossAxisOffset
          : component.itemCrossAxisOffset,
      }
      return flipped
    }
    case 't-pocket': {
      const cluster = narrowers.assert.pocketCluster(accessor.component.parent(component.id))
      const itemCrossAxisOffset = isCrossAxisFlip(cluster.orientation, axis)
        ? 0 - component.itemCrossAxisOffset
        : component.itemCrossAxisOffset
      return itemCrossAxisOffset === component.itemCrossAxisOffset ? component : { ...component, itemCrossAxisOffset }
    }
  }
}

const flipHole = (hole: HoleSchema, axis: FlipAxisSchema): HoleSchema => {
  switch (axis) {
    case 'horizontal':
      return {
        ...hole,
        ...flipCornerRadii(hole, axis),
        ...flipStretch(hole, axis),
        xAnchor: flipAnchor(hole.xAnchor),
        xOffset: hole.xAnchor === 'middle' ? -hole.xOffset : hole.xOffset,
      }
    case 'vertical':
      return {
        ...hole,
        ...flipCornerRadii(hole, axis),
        ...flipStretch(hole, axis),
        yAnchor: flipAnchor(hole.yAnchor),
        yOffset: hole.yAnchor === 'middle' ? -hole.yOffset : hole.yOffset,
      }
  }
}

const flipStitchLine = (
  stitchLine: StitchLineSchema,
  assembly: AssemblySchema,
  axis: FlipAxisSchema,
): StitchLineSchema => {
  switch (stitchLine.type) {
    case 't-pocket-stitch-line': {
      const accessor = accessors.assembly(assembly)
      const target = accessor.component.byId(stitchLine.targetId)
      const cluster = narrowers.is.pocketCluster(target)
        ? target
        : narrowers.assert.pocketCluster(accessor.component.parent(target.id))
      if (!isCrossAxisFlip(cluster.orientation, axis)) {
        return stitchLine
      }
      return {
        ...stitchLine,
        stitchDirection: stitchLine.stitchDirection === 'start-to-end' ? 'end-to-start' : 'start-to-end',
      }
    }
    case 'component-bounds-stitch-line': {
      const flipped: ComponentBoundsStitchLineSchema = {
        ...stitchLine,
        ...flipCornerRadii(stitchLine, axis),
        stitchDirection: stitchLine.stitchDirection === 'start-to-end' ? 'end-to-start' : 'start-to-end',
      }
      switch (axis) {
        case 'horizontal':
          return {
            ...flipped,
            left: stitchLine.right,
            right: stitchLine.left,
            topLeftCorner: stitchLine.topRightCorner,
            topRightCorner: stitchLine.topLeftCorner,
            bottomLeftCorner: stitchLine.bottomRightCorner,
            bottomRightCorner: stitchLine.bottomLeftCorner,
          }
        case 'vertical':
          return {
            ...flipped,
            top: stitchLine.bottom,
            bottom: stitchLine.top,
            topLeftCorner: stitchLine.bottomLeftCorner,
            topRightCorner: stitchLine.bottomRightCorner,
            bottomLeftCorner: stitchLine.topLeftCorner,
            bottomRightCorner: stitchLine.topRightCorner,
          }
      }
    }
  }
}

const flipCornerRadii = (value: HasCornerRadiusSchema, axis: FlipAxisSchema): HasCornerRadiusSchema => {
  switch (axis) {
    case 'horizontal':
      return {
        topLeftRadius: value.topRightRadius,
        topRightRadius: value.topLeftRadius,
        bottomLeftRadius: value.bottomRightRadius,
        bottomRightRadius: value.bottomLeftRadius,
      }
    case 'vertical':
      return {
        topLeftRadius: value.bottomLeftRadius,
        topRightRadius: value.bottomRightRadius,
        bottomLeftRadius: value.topLeftRadius,
        bottomRightRadius: value.topRightRadius,
      }
  }
}

const flipStretch = (value: HasStretchSchema, axis: FlipAxisSchema): HasStretchSchema => {
  switch (axis) {
    case 'horizontal':
      return {
        topStretch: value.topStretch,
        bottomStretch: value.bottomStretch,
        leftStretch: value.rightStretch,
        rightStretch: value.leftStretch,
      }
    case 'vertical':
      return {
        topStretch: value.bottomStretch,
        bottomStretch: value.topStretch,
        leftStretch: value.leftStretch,
        rightStretch: value.rightStretch,
      }
  }
}

const flipChildOrder = (
  component: RootPanelFaceSchema | PanelSchema | FrontPocketSchema | GuideSchema,
  axis: FlipAxisSchema,
): string[] => {
  return component.layoutOrientation === axis ? [...component.children].reverse() : component.children
}

const flipOffAxisAnchor = (
  component: PanelSchema | PocketClusterSchema,
  assembly: AssemblySchema,
  axis: FlipAxisSchema,
  flippedComponentIds: ReadonlySet<string>,
): AnchorSchema => {
  const parent = accessors.assembly(assembly).optional.component.parent(component.id)
  if (!isDefined(parent) || !flippedComponentIds.has(parent.id)) {
    return component.offAxisAnchor
  }
  switch (parent.type) {
    case 'root-panel':
      return component.offAxisAnchor
    case 'root-panel-face':
    case 'guide':
    case 'panel':
    case 'front-pocket':
      return parent.layoutOrientation !== axis ? flipAnchor(component.offAxisAnchor) : component.offAxisAnchor
    case 'pocket-cluster':
    case 't-pocket':
      return component.offAxisAnchor
  }
}

const flipAnchor = (anchor: AnchorSchema): AnchorSchema => {
  switch (anchor) {
    case 'start':
      return 'end'
    case 'middle':
      return 'middle'
    case 'end':
      return 'start'
  }
}

const flipOrientation = (orientation: PocketOrientationSchema, axis: FlipAxisSchema): PocketOrientationSchema => {
  switch (axis) {
    case 'horizontal':
      if (orientation === 'left') {
        return 'right'
      }
      return orientation === 'right' ? 'left' : orientation
    case 'vertical':
      if (orientation === 'up') {
        return 'down'
      }
      return orientation === 'down' ? 'up' : orientation
  }
}

const isCrossAxisFlip = (orientation: PocketOrientationSchema, axis: FlipAxisSchema): boolean => {
  const hasHorizontalOpening = orientation === 'up' || orientation === 'down'
  return hasHorizontalOpening ? axis === 'horizontal' : axis === 'vertical'
}
