import { Box, chakra, HStack, Icon, Portal, Text, VStack, type Tokens } from '@chakra-ui/react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type ClientRect,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimationFunctionArguments,
} from '@dnd-kit/core'
import { useCallback, useRef, useState, type FC, type MouseEvent, type ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { PiDotsSixVertical, PiPencilSimple, PiTrash } from 'react-icons/pi'
import { useDrawAreaContext } from '../../../contexts/DrawAreaContext'
import { usePocketItemTemplates } from '../../../contexts/PocketItemTemplatesContext'
import { useAssembly } from '../../../hooks/useAssembly'
import { useAssemblyOperations } from '../../../hooks/useAssemblyOperations'
import { portalRef } from '../../../portalRefs'
import type { PocketItemSchema } from '../../../schemas/pocketItem'
import { getModelIcon } from '../../../utils/getModelIcon'
import { isDefined } from '../../../utils/isDefined'
import { selection as selectionIds } from '../../../utils/selection/selection'
import { EditorIconButton, type EditorIconButtonProps } from '../../common/EditorIconButton'

const ROW_HEIGHT: Tokens['sizes'] = '9'

type PocketReferenceDropPosition = 'before' | 'after'

const getDropTargetId = (itemId: string, position: PocketReferenceDropPosition): string => `${position}:${itemId}`

type PocketReferenceListProps = {
  pocketId: string
  items: readonly PocketItemSchema[]
  emptyMessage: string
}

export const PocketReferenceList: FC<PocketReferenceListProps> = ({ pocketId, items, emptyMessage }) => {
  const { assembly, accessor, isComputing, setEditingInputId } = useAssembly()
  const { insertPocketItem, removePocketItem } = useAssemblyOperations(assembly.id)
  const { selection } = useDrawAreaContext()
  const { inferPocketItemType } = usePocketItemTemplates()
  const [activeItemId, setActiveItemId] = useState<string | undefined>()
  const dropTargetRectRef = useRef<ClientRect | undefined>(undefined)
  const sensors = useSensors(useSensor(PointerSensor))
  const activeItem = items.find((item) => item.id === activeItemId)

  const handleRemove = useCallback(
    (itemId: string): void => {
      const referenceId = selectionIds.create.pocketItemReference(pocketId, itemId)
      setEditingInputId(undefined)
      if (selection.hovered === referenceId) {
        selection.clearHover()
      }
      if (selection.selected === referenceId) {
        selection.select(selectionIds.create.component(accessor.component.pocket(pocketId)))
      }
      removePocketItem({ id: itemId, pocketId })
    },
    [accessor, pocketId, removePocketItem, selection, setEditingInputId],
  )

  const handleDragStart = useCallback(
    ({ active }: DragStartEvent): void => {
      dropTargetRectRef.current = undefined
      setActiveItemId(isComputing ? undefined : items.find((item) => item.id === active.id)?.id)
    },
    [isComputing, items],
  )

  const handleDragCancel = useCallback((): void => {
    dropTargetRectRef.current = undefined
    setActiveItemId(undefined)
  }, [])

  const handleDragEnd = useCallback(
    ({ active, over }: DragEndEvent): void => {
      setActiveItemId(undefined)
      dropTargetRectRef.current = undefined
      if (isComputing || !isDefined(over)) {
        return
      }

      const draggedItem = items.find((item) => item.id === active.id)
      const targetIndex = items.findIndex(
        (item) => over.id === getDropTargetId(item.id, 'before') || over.id === getDropTargetId(item.id, 'after'),
      )
      const targetItem = items[targetIndex]
      if (!isDefined(draggedItem) || !isDefined(targetItem) || targetItem.id === draggedItem.id) {
        return
      }

      const beforeItemId =
        over.id === getDropTargetId(targetItem.id, 'before') ? targetItem.id : items[targetIndex + 1]?.id
      dropTargetRectRef.current = { ...over.rect }
      setEditingInputId(undefined)
      insertPocketItem({ id: draggedItem.id, componentId: pocketId, beforeItemId })
    },
    [insertPocketItem, isComputing, items, pocketId, setEditingInputId],
  )

  const handleDropAnimation = useCallback(
    async ({ active, dragOverlay, transform }: DropAnimationFunctionArguments): Promise<void> => {
      const targetRect = dropTargetRectRef.current
      dropTargetRectRef.current = undefined
      const destinationRect = targetRect ?? active.rect
      const centerOffsetX = isDefined(targetRect) ? (targetRect.width - dragOverlay.rect.width) / 2 : 0
      const centerOffsetY = isDefined(targetRect) ? (targetRect.height - dragOverlay.rect.height) / 2 : 0
      const x = transform.x + destinationRect.left + centerOffsetX - dragOverlay.rect.left
      const y = transform.y + destinationRect.top + centerOffsetY - dragOverlay.rect.top

      const animation = dragOverlay.node.animate(
        [
          {
            opacity: 1,
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scaleX}, ${transform.scaleY})`,
          },
          { opacity: 0, transform: `translate3d(${x}px, ${y}px, 0)` },
        ],
        { duration: isDefined(targetRect) ? 200 : 500, easing: 'ease', fill: 'forwards' },
      )
      await animation.finished
    },
    [],
  )

  if (items.length === 0) {
    return (
      <HStack h={ROW_HEIGHT} justify="center">
        <Text textStyle="xs" color="fg.muted" textAlign="center" truncate>
          {emptyMessage}
        </Text>
      </HStack>
    )
  }

  return (
    <DndContext
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <VStack align="stretch" gap="0">
        {items.map((item) => (
          <PocketReferenceListItem
            key={item.id}
            pocketId={pocketId}
            item={item}
            icon={getModelIcon(item, { accessor, inferPocketItemType })}
            activeItemId={activeItemId}
            isComputing={isComputing}
            onRemove={handleRemove}
          />
        ))}
      </VStack>
      <Portal container={portalRef}>
        <Box position="relative" zIndex="tooltip">
          <DragOverlay dropAnimation={handleDropAnimation}>
            {isDefined(activeItem) && (
              <PocketReferenceRowContent
                name={activeItem.name}
                icon={getModelIcon(activeItem, { accessor, inferPocketItemType })}
              />
            )}
          </DragOverlay>
        </Box>
      </Portal>
    </DndContext>
  )
}

type PocketReferenceListItemProps = {
  pocketId: string
  item: PocketItemSchema
  icon: IconType
  activeItemId: string | undefined
  isComputing: boolean
  onRemove: (itemId: string) => void
}

const PocketReferenceListItem: FC<PocketReferenceListItemProps> = ({
  pocketId,
  item,
  icon,
  activeItemId,
  isComputing,
  onRemove,
}) => {
  const { selection } = useDrawAreaContext()
  const { setEditingInputId } = useAssembly()
  const referenceId = selectionIds.create.pocketItemReference(pocketId, item.id)
  const isSelected = selection.selected === referenceId
  const isHovered = selection.hovered === referenceId
  const canAcceptDrop = !isComputing && isDefined(activeItemId) && activeItemId !== item.id
  const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef } = useDraggable({
    id: item.id,
    disabled: isComputing,
  })
  const { isOver: isBeforeOver, setNodeRef: setBeforeRef } = useDroppable({
    id: getDropTargetId(item.id, 'before'),
    disabled: !canAcceptDrop,
  })
  const { isOver: isAfterOver, setNodeRef: setAfterRef } = useDroppable({
    id: getDropTargetId(item.id, 'after'),
    disabled: !canAcceptDrop,
  })

  const handleSelect = useCallback((): void => {
    selection.select(referenceId)
  }, [referenceId, selection])

  const handlePointerEnter = useCallback((): void => {
    selection.hover(referenceId)
  }, [referenceId, selection])

  const handlePointerLeave = useCallback((): void => {
    if (selection.hovered === referenceId) {
      selection.clearHover()
    }
  }, [referenceId, selection])

  const handleDragHandleClick = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation()
  }, [])

  const handleEdit = useCallback(
    (event: MouseEvent<HTMLButtonElement>): void => {
      event.stopPropagation()
      if (isHovered) {
        selection.clearHover()
      }
      setEditingInputId(undefined)
      selection.select(selectionIds.create.pocketItem(item.id))
    },
    [isHovered, item.id, selection, setEditingInputId],
  )

  const handleRemove = useCallback(
    (event: MouseEvent<HTMLButtonElement>): void => {
      event.stopPropagation()
      onRemove(item.id)
    },
    [item.id, onRemove],
  )

  return (
    <Box
      ref={setNodeRef}
      position="relative"
      rounded="l2"
      bg={isSelected ? 'bg.info' : isHovered ? 'bg.muted' : undefined}
      cursor="pointer"
      onClick={handleSelect}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <PocketReferenceRowContent
        name={item.name}
        icon={icon}
        dragHandleProps={{
          ...attributes,
          ...listeners,
          ref: setActivatorNodeRef,
          type: 'button',
          readOnly: isComputing,
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          onClick: handleDragHandleClick,
        }}
        actions={
          <>
            <EditorIconButton
              type="button"
              size="2xs"
              variant="ghost"
              _hover={{ bg: 'bg.emphasized/80' }}
              onClick={handleEdit}
            >
              <PiPencilSimple />
            </EditorIconButton>
            <EditorIconButton
              type="button"
              size="2xs"
              variant="ghost"
              color="fg.error"
              _hover={{ bg: 'red.subtle' }}
              readOnly={isComputing}
              onClick={handleRemove}
            >
              <PiTrash />
            </EditorIconButton>
          </>
        }
      />
      {canAcceptDrop && (
        <Box display="flex" flexDirection="column" inset="0" pointerEvents="none" position="absolute">
          <Box flex="1" ref={setBeforeRef} />
          <Box flex="1" ref={setAfterRef} />
        </Box>
      )}
      {isBeforeOver && <PocketReferenceDropIndicator position="before" />}
      {isAfterOver && <PocketReferenceDropIndicator position="after" />}
    </Box>
  )
}

type PocketReferenceDropIndicatorProps = {
  position: PocketReferenceDropPosition
}

const PocketReferenceDropIndicator: FC<PocketReferenceDropIndicatorProps> = ({ position }) => {
  const isBefore = position === 'before'

  return (
    <Box
      bg="border.info"
      bottom={isBefore ? undefined : '-1px'}
      h="2px"
      insetInline="0"
      pointerEvents="none"
      position="absolute"
      top={isBefore ? '-1px' : undefined}
      zIndex="2"
    />
  )
}

type PocketReferenceRowContentProps = {
  name: string
  icon: IconType
  dragHandleProps?: EditorIconButtonProps
  actions?: ReactNode
}

const PocketReferenceRowContent: FC<PocketReferenceRowContentProps> = ({ name, icon, dragHandleProps, actions }) => {
  const isPreview = !isDefined(dragHandleProps)

  return (
    <HStack
      h={ROW_HEIGHT}
      gap="1"
      px="1"
      rounded="l2"
      bg={isPreview ? 'bg.info/90' : undefined}
      aria-hidden={isPreview ? true : undefined}
      pointerEvents={isPreview ? 'none' : undefined}
    >
      <EditorIconButton as={isPreview ? 'span' : 'button'} size="2xs" variant="ghost" {...dragHandleProps}>
        <PiDotsSixVertical />
      </EditorIconButton>
      <chakra.button
        as={isPreview ? 'span' : 'button'}
        type={isPreview ? undefined : 'button'}
        display="flex"
        alignItems="center"
        gap="1.5"
        flex="1"
        minW="0"
        h="full"
        cursor={isPreview ? undefined : 'pointer'}
        textAlign="start"
      >
        <Icon as={icon} size="sm" flexShrink="0" />
        <Text as="span" textStyle="sm" truncate>
          {name}
        </Text>
      </chakra.button>
      {actions}
    </HStack>
  )
}
