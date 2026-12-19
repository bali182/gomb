import { Box, Breadcrumb, Text } from '@chakra-ui/react'
import { Fragment, useCallback, useMemo, type FC, type MouseEvent } from 'react'
import { useDrawAreaContext } from '../contexts/DrawAreaContext'
import { usePocketItemTemplates } from '../contexts/PocketItemTemplatesContext'
import { useAssembly } from '../hooks/useAssembly'
import type { ModelObjectSchema } from '../schemas/modelObject'
import { getModelIcon } from '../utils/getModelIcon'
import { isDefined } from '../utils/isDefined'
import { selection as selectionIds } from '../utils/selection/selection'
import { getBindingModelPath } from './binding-editors/bindingFieldUtils'

export const SelectionBreadcrumb: FC = () => {
  const { selection } = useDrawAreaContext()
  const { assembly, accessor } = useAssembly()
  const { inferPocketItemType } = usePocketItemTemplates()
  const { selected } = selection

  const path = useMemo<ModelObjectSchema[]>(() => {
    if (!isDefined(selected)) {
      return []
    }
    if (selectionIds.is.pocketItemReference(selected)) {
      const reference = selectionIds.resolve.pocketItemReference(accessor, selected)
      return isDefined(reference) ? getBindingModelPath(reference[0], assembly) : []
    }
    let model: ModelObjectSchema | undefined
    if (selectionIds.is.component(selected)) {
      model = selectionIds.resolve.component(accessor, selected)
    } else if (selectionIds.is.stitchLine(selected)) {
      model = selectionIds.resolve.stitchLine(accessor, selected)
    } else if (selectionIds.is.hole(selected)) {
      model = selectionIds.resolve.hole(accessor, selected)
    }
    return isDefined(model) ? getBindingModelPath(model, assembly) : []
  }, [selected, assembly, accessor])

  const preventFocusChange = useCallback((event: MouseEvent): void => {
    event.preventDefault()
  }, [])

  const stopPropagation = useCallback((event: MouseEvent): void => {
    event.stopPropagation()
  }, [])

  if (path.length === 0) {
    return null
  }

  return (
    <Breadcrumb.Root
      size="sm"
      width="fit-content"
      maxWidth="full"
      overflow="hidden"
      onMouseDown={preventFocusChange}
      onMouseUp={stopPropagation}
      onClick={stopPropagation}
    >
      <Breadcrumb.List flexWrap="nowrap" minWidth="0" overflow="hidden">
        {path.map((model, index) => {
          const Icon = getModelIcon(model, { accessor, inferPocketItemType })
          const selectionId = selectionIds.create.assemblyItem(model)
          return (
            <Fragment key={model.id}>
              {index > 0 && <Breadcrumb.Separator flexShrink="0" />}
              <Breadcrumb.Item minWidth="5" flexShrink="1">
                <Breadcrumb.Link asChild minWidth="0" maxWidth="full">
                  <button
                    type="button"
                    onPointerEnter={(): void => selection.hover(selectionId)}
                    onPointerLeave={selection.clearHover}
                    onClick={(): void => {
                      selection.clearHover()
                      selection.select(selectionId)
                    }}
                  >
                    <Box as="span" flexShrink="0">
                      <Icon />
                    </Box>
                    <Text as="span" minWidth="0" truncate>
                      {model.name}
                    </Text>
                  </button>
                </Breadcrumb.Link>
              </Breadcrumb.Item>
            </Fragment>
          )
        })}
      </Breadcrumb.List>
    </Breadcrumb.Root>
  )
}
