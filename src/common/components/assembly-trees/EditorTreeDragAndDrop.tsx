import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useCallback, useMemo, useState, type FC, type ReactNode } from 'react'
import { useAssembly } from '../../hooks/useAssembly'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import type { AssemblyTreeDragDataSchema } from '../../schemas/dragData'
import type { ComponentTreeDropDataSchema } from '../../schemas/dropData'
import { isAssemblyTreeDragData, isComponentTreeDropData } from '../../typia'
import { isDefined } from '../../utils/isDefined'
import { TreeDragAndDropContext, type TreeDragAndDropContextValue } from './TreeDragAndDropContext'
import { TreeDragPreview } from './TreeDragPreview'
import { useTreeDropAnimation } from './useTreeDropAnimation'

type EditorTreeDragAndDropProps = {
  children: ReactNode
}

export const EditorTreeDragAndDrop: FC<EditorTreeDragAndDropProps> = ({ children }) => {
  const { assembly, accessor, isComputing, setEditingInputId } = useAssembly()
  const operations = useAssemblyOperations(assembly.id)
  const [activeDragData, setActiveDragData] = useState<AssemblyTreeDragDataSchema | undefined>(undefined)
  const { dropTargetRectRef, handleDropAnimation } = useTreeDropAnimation()
  const sensors = useSensors(useSensor(PointerSensor))
  const canDragAndDrop = isDefined(assembly) && !isComputing

  const handleDrop = useCallback(
    (dragData: AssemblyTreeDragDataSchema, dropData: ComponentTreeDropDataSchema): boolean => {
      switch (dropData.kind) {
        case 'component-reorder': {
          switch (dragData.kind) {
            case 'component':
              operations.moveComponent({
                id: dragData.componentId,
                targetParentId: dropData.targetParentId,
                beforeComponentId: dropData.beforeComponentId,
              })
              return true
            default:
              return false
          }
        }
        case 'component-attachment': {
          switch (dragData.kind) {
            case 'component':
              return false
            case 'hole':
              operations.moveHole({
                id: dragData.holeId,
                targetComponentId: dropData.componentId,
              })
              return true
            case 'stitch-line':
              operations.moveStitchLine({
                id: dragData.stitchLineId,
                targetType: 'component',
                targetId: dropData.componentId,
              })
              return true
            case 'pocket-item':
            case 'pocket-item-reference':
              operations.insertPocketItem({
                id: dragData.node.item.id,
                componentId: dropData.componentId,
              })
              return true
            case 'pocket-opening':
              operations.attachPocketOpening({
                openingId: dragData.openingId,
                componentId: dropData.componentId,
              })
              return true
          }
        }
        case 'pocket-item-insertion': {
          switch (dragData.kind) {
            case 'pocket-item':
            case 'pocket-item-reference':
              operations.insertPocketItem({
                id: dragData.node.item.id,
                componentId: dropData.componentId,
                beforeItemId: dropData.beforeItemId,
              })
              return true
            default:
              return false
          }
        }
        case 'hole-stitch-line': {
          switch (dragData.kind) {
            case 'stitch-line':
              operations.moveStitchLine({
                id: dragData.stitchLineId,
                targetType: 'hole',
                targetId: dropData.holeId,
              })
              return true
            default:
              return false
          }
        }
      }
    },
    [operations],
  )

  const handleDragStart = useCallback(
    ({ active }: DragStartEvent): void => {
      dropTargetRectRef.current = undefined
      if (!canDragAndDrop) {
        return
      }
      const dragData: unknown = active.data.current
      if (isAssemblyTreeDragData(dragData)) {
        setActiveDragData(dragData)
      }
    },
    [canDragAndDrop, dropTargetRectRef],
  )

  const handleDragCancel = useCallback(
    (_event: DragCancelEvent): void => {
      dropTargetRectRef.current = undefined
      setActiveDragData(undefined)
    },
    [dropTargetRectRef],
  )

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent): void => {
      setActiveDragData(undefined)
      dropTargetRectRef.current = undefined
      if (!canDragAndDrop || !isDefined(over)) {
        return
      }
      const dragData: unknown = active.data.current
      const dropData: unknown = over.data.current
      if (!isAssemblyTreeDragData(dragData) || !isComponentTreeDropData(dropData)) {
        return
      }
      if (handleDrop(dragData, dropData)) {
        dropTargetRectRef.current = { ...over.rect }
        setEditingInputId(undefined)
      }
    },
    [canDragAndDrop, dropTargetRectRef, handleDrop, setEditingInputId],
  )

  const context = useMemo<TreeDragAndDropContextValue>(
    (): TreeDragAndDropContextValue => ({ activeDragData }),
    [activeDragData],
  )

  return (
    <DndContext
      collisionDetection={pointerWithin}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
      sensors={sensors}
    >
      <TreeDragAndDropContext.Provider value={context}>
        {children}
        <DragOverlay dropAnimation={handleDropAnimation}>
          {isDefined(activeDragData) && isDefined(assembly) && (
            <TreeDragPreview dragData={activeDragData} accessor={accessor} />
          )}
        </DragOverlay>
      </TreeDragAndDropContext.Provider>
    </DndContext>
  )
}
