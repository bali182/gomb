import { useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { useDrawAreaContext } from '../../contexts/DrawAreaContext'
import { useSvgFace } from '../../contexts/SvgFaceContext'
import { useAssembly } from '../../hooks/useAssembly'
import { useComputedAssembly } from '../../hooks/useComputedAssembly'
import { useGlobalSettings } from '../../hooks/useGlobalSettings'
import { usePath } from '../../hooks/usePath'
import type { PocketSchema } from '../../schemas/components'
import type { DrawAreaComponentBackgroundStyleParams, DrawAreaComponentStyleParams } from '../../schemas/drawArea'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { selection as selectionIds } from '../../utils/selection/selection'
import { Guide } from './Guide'
import { HoleHighlights } from './HoleHighlights'
import { Panel } from './Panel'
import { PocketCluster } from './PocketCluster'
import { PocketItem } from './PocketItem'
import { PureSvgComponent } from './PureSvgComponent'
import { PureSvgPocketOpening } from './PureSvgPocketOpening'
import { SelectionPortal } from './SelectionPortal'
import { SizeLabel } from './SizeLabel'
import { StitchLines } from './StitchLines'
import { SvgComponentLayers } from './SvgComponentLayers'

type PocketProps = {
  componentId: string
  nestingLevel: number
}

export const Pocket: FC<PocketProps> = ({ componentId, nestingLevel }) => {
  const { componentStyles, selectionStyles, isInteractive, isShowingPocketItems, selection } = useDrawAreaContext()
  const { hover, clearHover, select, selected, hovered } = selection
  const { settings } = useGlobalSettings()
  const { accessor } = useAssembly()
  const { computedAccessor } = useComputedAssembly()
  const computed = computedAccessor.component.pocket(componentId)
  const { direction } = useSvgFace()
  const children = narrowers.is.computedFrontPocket(computed) ? computedAccessor.component.children(componentId) : []
  const orderedItems = direction === 'reverse' ? [...computed.items].reverse() : computed.items
  const orderedChildren = direction === 'reverse' ? [...children].reverse() : children
  const path = usePath(computed.path)
  const openingPath = usePath(computed.openingPath)

  const pocket = useMemo<PocketSchema>(() => accessor.component.pocket(componentId), [accessor.component, componentId])

  const backgroundStyleParams: DrawAreaComponentBackgroundStyleParams = {
    component: pocket,
    nestingLevel,
  }
  const style: DrawAreaComponentStyleParams = { component: pocket }

  const pocketSelectionId = selectionIds.create.component(pocket)
  const enter = useCallback((): void => hover(pocketSelectionId), [pocketSelectionId, hover])

  const leave = useCallback((): void => clearHover(), [clearHover])

  const click = useCallback(
    (event: MouseEvent<SVGPathElement>): void => {
      event.stopPropagation()
      select(pocketSelectionId)
    },
    [pocketSelectionId, select],
  )
  const active = selection.selected === pocketSelectionId || selection.hovered === pocketSelectionId
  const opening = accessor.optional.pocketOpening.byId(pocket.openingId)
  const isOpeningSelected =
    isDefined(opening) && isDefined(selected) && selectionIds.matches.pocketOpening(selected, opening)
  const isOpeningHovered =
    isDefined(opening) && isDefined(hovered) && selectionIds.matches.pocketOpening(hovered, opening)

  return (
    <>
      <SvgComponentLayers
        before={
          isShowingPocketItems &&
          orderedItems.map((item) => (
            <PocketItem key={item.item.id} owner={pocket} pocketItem={item.item} path={item.path} />
          ))
        }
        content={
          <SvgComponentLayers
            before={<StitchLines componentId={componentId} surface="back" />}
            after={<StitchLines componentId={componentId} surface="front" />}
            content={
              <>
                <PureSvgComponent
                  mode={active ? 'hit-area' : 'normal'}
                  selectionId={pocketSelectionId}
                  path={path}
                  boundingRect={computed.boundingRect}
                  fillColor={componentStyles.getBackgroundColor(backgroundStyleParams)}
                  strokeColor={componentStyles.getBorderColor(style)}
                  strokeWidth={componentStyles.getBorderThickness(style)}
                  selectionColor={selectionStyles.getSelectionColor()}
                  disablePointerEvents={!isInteractive}
                  onPointerEnter={isInteractive ? enter : undefined}
                  onPointerLeave={isInteractive ? leave : undefined}
                  onClick={isInteractive ? click : undefined}
                />
                {active && (
                  <SelectionPortal>
                    <PureSvgComponent
                      mode="selected"
                      selectionId={pocketSelectionId}
                      path={path}
                      boundingRect={computed.boundingRect}
                      fillColor={componentStyles.getBackgroundColor(backgroundStyleParams)}
                      strokeColor={componentStyles.getBorderColor(style)}
                      strokeWidth={componentStyles.getBorderThickness(style)}
                      selectionColor={selectionStyles.getSelectionColor()}
                    />
                  </SelectionPortal>
                )}
                {(isOpeningSelected || isOpeningHovered) && (
                  <SelectionPortal>
                    <PureSvgPocketOpening
                      path={openingPath}
                      boundingRect={computed.boundingRect}
                      strokeColor={selectionStyles.getSelectionColor()}
                      strokeWidth={componentStyles.getBorderThickness(style)}
                    />
                  </SelectionPortal>
                )}
                <HoleHighlights componentId={componentId} />
              </>
            }
          />
        }
        after={orderedChildren.map((child) => {
          switch (child.type) {
            case 'computed-guide':
              return <Guide key={child.componentId} componentId={child.componentId} nestingLevel={nestingLevel + 1} />
            case 'computed-panel':
              return <Panel key={child.componentId} componentId={child.componentId} nestingLevel={nestingLevel + 1} />
            case 'computed-pocket-cluster':
              return (
                <PocketCluster
                  key={child.componentId}
                  componentId={child.componentId}
                  nestingLevel={nestingLevel + 1}
                />
              )
            default:
              return undefined
          }
        })}
      />
      {settings.view.componentDimensionsVisible && active && (
        <SizeLabel reference="bottom-right" boundingRect={computed.boundingRect} />
      )}
    </>
  )
}
