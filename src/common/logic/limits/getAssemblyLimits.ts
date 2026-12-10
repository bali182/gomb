import type { ComponentSchema } from '../../schemas/components'
import type { ComputedComponentSchema, ComputedStitchLineSchema } from '../../schemas/computed'
import type {
  AssemblyLimitsSchema,
  ComponentLimitsSchema,
  HoleLimitsSchema,
  StitchLineLimitsSchema,
} from '../../schemas/limits'
import type { ResolvedStitchLineSchema, StitchLineCommonConfigSchema } from '../../schemas/stitching'
import type { AssemblySchema, ComputedAssemblyGeometrySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { getResolvedStitchLine } from '../../utils/getResolvedStitchLine'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { normalizePocketCluster } from '../normalizePocketCluster'
import type { ComponentBoundsStitchLineTarget } from '../stitching/helperTypes'
import { getComponentBoundsStitchLineLimits } from './getComponentBoundsStitchLineLimits'
import { getFrontPocketLimits } from './getFrontPocketLimits'
import { getGuideLimits } from './getGuideLimits'
import { getHoleLimits } from './getHoleLimits'
import { getPanelLimits } from './getPanelLimits'
import { getPocketClusterLimits } from './getPocketClusterLimits'
import { getPocketItemLimits } from './getPocketItemLimits'
import { getRootPanelLimits } from './getRootPanelLimits'
import { getTPocketLimits } from './getTPocketLimits'
import { getTPocketStitchLineLimits } from './getTPocketStitchLineLimits'

/** Uses completed geometry without rebuilding paths, layout, holes or stitch routes. */
export const getAssemblyLimits = (
  assembly: AssemblySchema,
  computedAssembly: ComputedAssemblyGeometrySchema,
  stitchingSettings: StitchLineCommonConfigSchema,
): AssemblyLimitsSchema => ({
  pocketItems: Object.fromEntries(
    accessors
      .assembly(assembly)
      .pocketItem.pocketItems()
      .map((item) => [item.id, getPocketItemLimits(item)]),
  ),
  components: collectComponentLimits(assembly, computedAssembly),
  holes: collectHoleLimits(assembly, computedAssembly),
  stitchLines: collectStitchLineLimits(assembly, computedAssembly, stitchingSettings),
})

const collectComponentLimits = (
  assembly: AssemblySchema,
  computedAssembly: ComputedAssemblyGeometrySchema,
): Record<string, ComponentLimitsSchema> => {
  const accessor = accessors.assembly(assembly)
  const limits: Record<string, ComponentLimitsSchema> = {}
  const parents: Record<string, ComputedComponentSchema> = {}
  for (const parent of Object.values(computedAssembly.components)) {
    for (const childId of narrowers.is.computedRootPanel(parent)
      ? [parent.frontFaceId, parent.backFaceId]
      : parent.children) {
      parents[childId] = parent
    }
  }
  for (const computed of Object.values(computedAssembly.components)) {
    const component = accessor.optional.component.byId(computed.componentId)
    if (!isDefined(component)) {
      continue
    }
    const componentLimits = getComponentLimits(component, computed, parents[component.id], assembly)
    if (isDefined(componentLimits)) {
      limits[component.id] = componentLimits
    }
  }
  return limits
}

const collectHoleLimits = (
  assembly: AssemblySchema,
  computedAssembly: ComputedAssemblyGeometrySchema,
): Record<string, HoleLimitsSchema> => {
  const accessor = accessors.assembly(assembly)
  const limits: Record<string, HoleLimitsSchema> = {}
  for (const computed of Object.values(computedAssembly.holes)) {
    const hole = accessor.optional.hole.byId(computed.holeId)
    const owner = computedAssembly.components[computed.componentId]
    if (isDefined(hole) && isDefined(owner)) {
      limits[hole.id] = getHoleLimits(hole, computed, owner)
    }
  }
  return limits
}

const collectStitchLineLimits = (
  assembly: AssemblySchema,
  computedAssembly: ComputedAssemblyGeometrySchema,
  stitchingSettings: StitchLineCommonConfigSchema,
): Record<string, StitchLineLimitsSchema> => {
  const limits: Record<string, StitchLineLimitsSchema> = {}
  for (const source of assembly.stitchLines) {
    const computed = computedAssembly.stitchLines[source.id]
    if (!isDefined(computed)) {
      continue
    }
    const stitchLine = getResolvedStitchLine(source, stitchingSettings)
    const stitchLineLimits = getStitchLineLimits(stitchLine, computed, computedAssembly)
    if (isDefined(stitchLineLimits)) {
      limits[source.id] = stitchLineLimits
    }
  }
  return limits
}

const getStitchLineLimits = (
  stitchLine: ResolvedStitchLineSchema,
  computed: ComputedStitchLineSchema,
  computedAssembly: ComputedAssemblyGeometrySchema,
): StitchLineLimitsSchema | undefined => {
  switch (stitchLine.type) {
    case 'component-bounds-stitch-line': {
      const computedTarget =
        stitchLine.targetType === 'hole'
          ? computedAssembly.holes[stitchLine.targetId]
          : computedAssembly.components[stitchLine.targetId]
      if (!isDefined(computedTarget)) {
        return undefined
      }
      const target: ComponentBoundsStitchLineTarget = {
        componentId: computedTarget.componentId,
        boundingRect: computedTarget.boundingRect,
        cornerRadius: computedTarget.cornerRadius,
      }
      return getComponentBoundsStitchLineLimits(stitchLine, computed, target)
    }
    case 't-pocket-stitch-line': {
      const cluster = computedAssembly.components[stitchLine.targetId]
      if (
        !isDefined(cluster) ||
        (!narrowers.is.computedTPocket(cluster) && !narrowers.is.computedPocketCluster(cluster))
      ) {
        return undefined
      }
      return getTPocketStitchLineLimits(stitchLine, computed, cluster)
    }
  }
}

const getComponentLimits = (
  component: ComponentSchema,
  computed: ComputedComponentSchema,
  parent: ComputedComponentSchema | undefined,
  assembly: AssemblySchema,
): ComponentLimitsSchema | undefined => {
  switch (component.type) {
    case 'root-panel-face':
      return { type: component.type }
    case 'root-panel':
      return getRootPanelLimits(component, narrowers.assert.computedRootPanel(computed))
    case 'guide':
      if (!isDefined(parent)) {
        return undefined
      }
      return getGuideLimits(component, narrowers.assert.computedGuide(computed), parent)
    case 'panel':
      if (!isDefined(parent)) {
        return undefined
      }
      return getPanelLimits(component, narrowers.assert.computedPanel(computed), parent)
    case 'front-pocket': {
      if (!isDefined(parent) || !narrowers.is.computedPocketCluster(parent)) {
        return undefined
      }
      const cluster = accessors.assembly(assembly).optional.component.pocketCluster(parent.componentId)
      if (!isDefined(cluster)) {
        return undefined
      }
      return getFrontPocketLimits(
        component,
        accessors.assembly(assembly).pocketOpening.byId(component.openingId),
        narrowers.assert.computedFrontPocket(computed),
        normalizePocketCluster(cluster, parent.boundingRect),
        parent,
      )
    }
    case 't-pocket': {
      if (!isDefined(parent) || !narrowers.is.computedPocketCluster(parent)) {
        return undefined
      }
      const cluster = accessors.assembly(assembly).optional.component.pocketCluster(parent.componentId)
      if (!isDefined(cluster)) {
        return undefined
      }
      return getTPocketLimits(
        component,
        accessors.assembly(assembly).pocketOpening.byId(component.openingId),
        narrowers.assert.computedTPocket(computed),
        normalizePocketCluster(cluster, parent.boundingRect),
      )
    }
    case 'pocket-cluster':
      if (!isDefined(parent)) {
        return undefined
      }
      return getPocketClusterLimits(component, narrowers.assert.computedPocketCluster(computed), parent)
  }
}
