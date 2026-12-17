import { Icon, Splitter } from '@chakra-ui/react'
import { useCallback, useMemo, useState, type FC, type ReactNode } from 'react'
import { PiLinkSimpleHorizontal, PiLinkSimpleHorizontalBold } from 'react-icons/pi'
import { useAssemblyOperations } from '../../hooks/useAssemblyOperations'
import { useTranslation } from '../../hooks/useTranslation'
import { createBindingEditPlan } from '../../logic/bindings/createBindingEditPlan'
import { getCommonBindingProperties } from '../../logic/bindings/getCommonBindingProperties'
import { getValidBindingPropertyChanges } from '../../logic/bindings/getValidBindingPropertyChanges'
import { isBindingPropertyChangeEffective } from '../../logic/bindings/isBindingPropertyChangeEffective'
import type {
  BindingEditPlanSchema,
  BindingPropertyActionSchema,
  BindingPropertyChangeSchema,
  BindingPropertyEditSchema,
  CommonBindingPropertySchema,
} from '../../schemas/bindingEditing'
import type { BindingFieldNameSchema } from '../../schemas/bindings'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type { AssemblySchema } from '../../schemas/subProject'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { CommonEmptyState } from '../common/CommonEmptyState'
import { ComponentTree } from '../component-tree/ComponentTree'
import type { ProjectTreeNode } from '../component-tree/types/nodeTypes'
import { getNextExpandedNodeIds } from '../component-tree/utils/getNextExpandedNodeIds'
import { getComponentNodeId, getHoleNodeId, getStitchLineNodeId } from '../component-tree/utils/treeNodeIds'
import { useComponentTreeCollection } from '../component-tree/utils/useComponentTreeCollection'
import { EditDialog } from '../EditDialog'
import { PocketOpeningTree } from '../pocket-opening-tree/PocketOpeningTree'
import type { PocketOpeningTreeItemNode, PocketOpeningTreeNode } from '../pocket-opening-tree/types/nodeTypes'
import {
  getPocketOpeningNodeId,
  usePocketOpeningTreeCollection,
} from '../pocket-opening-tree/utils/usePocketOpeningTreeCollection'
import { BindingPropertyList } from './BindingPropertyList'

type EditBindingsDialogProps = {
  source: ModelObjectSchema
  assembly: AssemblySchema
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

type EditBindingsSelection = {
  treeNodeIds: string[]
  changes: BindingPropertyChangeSchema[]
}

const panels: Splitter.PanelData[] = [
  { id: 'models', resizeBehavior: 'preserve-pixel-size', minSize: 15, maxSize: 70 },
  { id: 'properties', minSize: 30 },
]
const defaultSplitterSizes: (number | string)[] = ['300px', 'auto']

export const EditBindingsDialog: FC<EditBindingsDialogProps> = ({ source, assembly, isOpen, onOpenChange }) => {
  const { t } = useTranslation()
  const { editBindings } = useAssemblyOperations(assembly.id)
  const componentTree = useComponentTreeCollection(assembly)
  const openingTree = usePocketOpeningTreeCollection(assembly.pocketOpenings)
  const isPocketOpeningSource = narrowers.is.pocketOpening(source)
  const selectionEmptyState = isPocketOpeningSource
    ? t.project.editors.emptyStates.selectBindingOpening
    : t.project.editors.emptyStates.selectBindingComponent
  const sourceNodeId = getSourceNodeId(source)
  const [selection, setSelection] = useState<EditBindingsSelection>({ treeNodeIds: [sourceNodeId], changes: [] })
  const [expandedNodeIds, setExpandedNodeIds] = useState<string[]>(() => getNextExpandedNodeIds(source, assembly, []))

  const modelsByNodeId = useMemo<Map<string, ModelObjectSchema>>(() => {
    const models = new Map<string, ModelObjectSchema>()
    if (!isPocketOpeningSource) {
      for (const node of componentTree.flatten()) {
        if (!componentTree.isRootNode(node)) {
          models.set(node.id, getProjectTreeModel(node))
        }
      }
    } else {
      for (const node of openingTree.flatten()) {
        if (node.kind === 'pocket-opening') {
          models.set(node.id, node.opening)
        }
      }
    }
    return models
  }, [componentTree, openingTree, isPocketOpeningSource])

  const selectedModels = useMemo<ModelObjectSchema[]>(
    () => selection.treeNodeIds.map((nodeId) => modelsByNodeId.get(nodeId)).filter(isDefined),
    [modelsByNodeId, selection.treeNodeIds],
  )
  const properties = useMemo<CommonBindingPropertySchema[]>(
    () => getCommonBindingProperties(assembly, selectedModels),
    [assembly, selectedModels],
  )
  const changes = useMemo<BindingPropertyChangeSchema[]>(
    () => (selectedModels.length < 2 ? [] : getValidBindingPropertyChanges(properties, selection.changes)),
    [properties, selection.changes, selectedModels.length],
  )
  const edits = useMemo<BindingPropertyEditSchema[]>(
    () =>
      changes.flatMap((change): BindingPropertyEditSchema[] => {
        const property = properties.find((property) => property.field === change.field)
        return isDefined(property) ? [{ ...change, fields: property.fields }] : []
      }),
    [properties, changes],
  )
  const plan = useMemo<BindingEditPlanSchema | undefined>(
    () => createBindingEditPlan(assembly, edits),
    [assembly, edits],
  )
  const canSubmit =
    selectedModels.length > 1 && isDefined(plan) && (plan.bindings !== assembly.bindings || plan.newBindings.length > 0)

  const handleReset = useCallback((): void => {
    setSelection({ treeNodeIds: [sourceNodeId], changes: [] })
    setExpandedNodeIds(getNextExpandedNodeIds(source, assembly, []))
  }, [sourceNodeId, source, assembly])

  const handleSelectionChange = useCallback(
    (nodeIds: string[]): void => {
      const models: ModelObjectSchema[] = []
      const nextNodeIds: string[] = []
      for (const nodeId of nodeIds) {
        if (nextNodeIds.includes(nodeId)) {
          continue
        }
        const model = modelsByNodeId.get(nodeId)
        if (isDefined(model) && getCommonBindingProperties(assembly, [...models, model]).length > 0) {
          models.push(model)
          nextNodeIds.push(nodeId)
        }
      }
      const nextProperties = getCommonBindingProperties(assembly, models)
      setSelection(
        (current: EditBindingsSelection): EditBindingsSelection => ({
          treeNodeIds: nextNodeIds,
          changes: models.length < 2 ? [] : getValidBindingPropertyChanges(nextProperties, current.changes),
        }),
      )
    },
    [modelsByNodeId, assembly],
  )

  const isComponentNodeSelectable = useCallback(
    (node: ProjectTreeNode): boolean =>
      selection.treeNodeIds.includes(node.id) ||
      getCommonBindingProperties(assembly, [...selectedModels, getProjectTreeModel(node)]).length > 0,
    [selection.treeNodeIds, selectedModels, assembly],
  )
  const isOpeningNodeSelectable = useCallback(
    (node: PocketOpeningTreeNode): boolean =>
      node.kind === 'pocket-opening' &&
      (selection.treeNodeIds.includes(node.id) ||
        getCommonBindingProperties(assembly, [...selectedModels, node.opening]).length > 0),
    [selection.treeNodeIds, selectedModels, assembly],
  )

  const renderModelBindingBadge = useCallback(
    (model: ModelObjectSchema): ReactNode => {
      const accessor = accessors.assembly(assembly)
      return accessor.binding.byModel(model.id).length > 0 ? (
        <Icon as={PiLinkSimpleHorizontalBold} boxSize="full" />
      ) : null
    },
    [assembly],
  )

  const renderComponentBindingBadge = useCallback(
    (node: ProjectTreeNode): ReactNode => renderModelBindingBadge(getProjectTreeModel(node)),
    [renderModelBindingBadge],
  )

  const renderPocketOpeningBindingBadge = useCallback(
    (node: PocketOpeningTreeItemNode): ReactNode => renderModelBindingBadge(node.opening),
    [renderModelBindingBadge],
  )

  const handlePropertySelectionChange = useCallback(
    (field: BindingFieldNameSchema, action: BindingPropertyActionSchema): void => {
      setSelection((current: EditBindingsSelection): EditBindingsSelection => {
        const property = properties.find((property) => property.field === field)
        const changes = current.changes.filter((change) => change.field !== field)
        if (isDefined(property) && isBindingPropertyChangeEffective(property.fields, property.bindings, action)) {
          changes.push({ field, action })
        }
        return { ...current, changes: getValidBindingPropertyChanges(properties, changes) }
      })
    },
    [properties],
  )

  const handleToggleAll = useCallback(
    (action: BindingPropertyActionSchema): void => {
      setSelection((current: EditBindingsSelection): EditBindingsSelection => {
        const enabledProperties = properties.filter((property) => property.blockers.length === 0)
        const changes = current.changes.filter(
          (change) => !enabledProperties.some((property) => property.field === change.field),
        )
        for (const property of enabledProperties) {
          if (isBindingPropertyChangeEffective(property.fields, property.bindings, action)) {
            changes.push({ field: property.field, action })
          }
        }
        return { ...current, changes: getValidBindingPropertyChanges(properties, changes) }
      })
    },
    [properties],
  )

  const handlePropertyReset = useCallback((field: BindingFieldNameSchema): void => {
    setSelection(
      (current: EditBindingsSelection): EditBindingsSelection => ({
        ...current,
        changes: current.changes.filter((change) => change.field !== field),
      }),
    )
  }, [])

  const handleSubmit = useCallback((): void => {
    if (!canSubmit) {
      return
    }
    editBindings({ edits })
    onOpenChange(false)
  }, [canSubmit, editBindings, edits, onOpenChange])

  return (
    <EditDialog
      isOpen={isOpen}
      title={t.dialogs.editBindings.title}
      submit={t.dialogs.editBindings.positiveAction}
      canSubmit={canSubmit}
      onOpenChange={onOpenChange}
      onResetData={handleReset}
      onSubmit={handleSubmit}
      size="xl"
      height="2xl"
      scrollable={false}
      sectionDividers
    >
      <Splitter.Root
        panels={panels}
        defaultSize={defaultSplitterSizes}
        orientation="horizontal"
        flex="1"
        minHeight="0"
        minWidth="0"
      >
        <Splitter.Panel
          id="models"
          minHeight="0"
          minWidth="0"
          style={{ overflow: 'auto' }}
          bg="bg.subtle"
          px="3"
          py="3"
        >
          {!isPocketOpeningSource ? (
            <ComponentTree
              collection={componentTree}
              assembly={assembly}
              selection={selection.treeNodeIds}
              onSelectionChange={handleSelectionChange}
              selectionMode="multiple"
              isNodeSelectable={isComponentNodeSelectable}
              expandedNodeIds={expandedNodeIds}
              onExpandedChange={setExpandedNodeIds}
              hasDragAndDrop={false}
              isComputing={false}
              renderIconBadge={renderComponentBindingBadge}
            />
          ) : (
            <PocketOpeningTree
              collection={openingTree}
              selection={selection.treeNodeIds}
              onSelectionChange={handleSelectionChange}
              selectionMode="multiple"
              isNodeSelectable={isOpeningNodeSelectable}
              hasDragAndDrop={false}
              renderIconBadge={renderPocketOpeningBindingBadge}
            />
          )}
        </Splitter.Panel>
        <Splitter.ResizeTrigger id="models:properties">
          <Splitter.ResizeTriggerSeparator />
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel
          id="properties"
          minHeight="0"
          minWidth="0"
          display="flex"
          flexDirection="column"
          style={{ overflow: 'hidden' }}
          px="5"
          py="3"
        >
          {selectedModels.length < 2 ? (
            <CommonEmptyState
              icon={<PiLinkSimpleHorizontal />}
              title={selectionEmptyState.title}
              description={selectionEmptyState.description}
            />
          ) : (
            <BindingPropertyList
              properties={properties}
              changes={changes}
              plan={plan}
              assembly={assembly}
              onSelectionChange={handlePropertySelectionChange}
              onToggleAll={handleToggleAll}
              onReset={handlePropertyReset}
            />
          )}
        </Splitter.Panel>
      </Splitter.Root>
    </EditDialog>
  )
}

const getProjectTreeModel = (node: ProjectTreeNode): ModelObjectSchema => {
  switch (node.kind) {
    case 'component':
      return node.component
    case 'hole':
      return node.hole
    case 'stitch-line':
      return node.stitchLine
    case 'pocket-item-reference':
      return node.item
  }
}

const getSourceNodeId = (source: ModelObjectSchema): string => {
  if (narrowers.is.component(source)) {
    return getComponentNodeId(source.id)
  }
  if (narrowers.is.hole(source)) {
    return getHoleNodeId(source.id)
  }
  if (narrowers.is.stitchLine(source)) {
    return getStitchLineNodeId(source.id)
  }
  if (narrowers.is.pocketOpening(source)) {
    return getPocketOpeningNodeId(source.id)
  }
  throw new Error('Pocket item binding fields are not supported')
}
