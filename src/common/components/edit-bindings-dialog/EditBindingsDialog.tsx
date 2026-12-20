import { Splitter } from '@chakra-ui/react'
import { useCallback, useMemo, useState, type FC } from 'react'
import type { IconType } from 'react-icons'
import { PiLinkSimpleHorizontal, PiLinkSimpleHorizontalBold } from 'react-icons/pi'
import { useAssembly } from '../../hooks/useAssembly'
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
import type { AssemblyItemSelectionIdSchema } from '../../schemas/selectionId'
import type {
  ComponentTreeNodeSchema,
  ComponentTreeRootNodeSchema,
  PocketOpeningTreeItemNodeSchema,
  PocketOpeningTreeNodeSchema,
} from '../../schemas/treeNodes'
import { accessors } from '../../utils/accessors'
import { treeNodeIdFactory } from '../../utils/factory/treeIdFactory'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { ComponentTree } from '../assembly-trees/component-tree/ComponentTree'
import { getNextExpandedNodeIds } from '../assembly-trees/component-tree/utils/getNextExpandedNodeIds'
import { useComponentTreeCollection } from '../assembly-trees/component-tree/utils/useComponentTreeCollection'
import { PocketOpeningTree } from '../assembly-trees/pocket-opening-tree/PocketOpeningTree'
import { usePocketOpeningTreeCollection } from '../assembly-trees/pocket-opening-tree/utils/usePocketOpeningTreeCollection'
import { CommonEmptyState } from '../common/CommonEmptyState'
import { EditDialog } from '../EditDialog'
import { BindingPropertyList } from './BindingPropertyList'

type EditBindingsDialogProps = {
  source: ModelObjectSchema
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

export const EditBindingsDialog: FC<EditBindingsDialogProps> = ({ source, isOpen, onOpenChange }) => {
  const { t } = useTranslation()
  const { assembly, accessor } = useAssembly()
  const { editBindings } = useAssemblyOperations(assembly.id)
  const componentTree = useComponentTreeCollection(assembly)
  const openingTree = usePocketOpeningTreeCollection(assembly)
  const isPocketOpeningSource = narrowers.is.pocketOpening(source)
  const selectionEmptyState = isPocketOpeningSource
    ? t.project.editors.emptyStates.selectBindingOpening
    : t.project.editors.emptyStates.selectBindingComponent
  const sourceNodeId = getSourceNodeId(source)
  const [selection, setSelection] = useState<EditBindingsSelection>({ treeNodeIds: [sourceNodeId], changes: [] })
  const [initialExpandedNodeIds] = useState<string[]>(() => getNextExpandedNodeIds(sourceNodeId, accessor, []))
  const [expandedNodeIds, setExpandedNodeIds] = useState<string[]>(initialExpandedNodeIds)

  const modelsByNodeId = useMemo<Map<string, ModelObjectSchema>>(() => {
    const models = new Map<string, ModelObjectSchema>()
    if (!isPocketOpeningSource) {
      for (const node of componentTree.flatten()) {
        if (node.kind !== 'component-tree-root') {
          models.set(node.id, getComponentTreeModel(node))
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
    setExpandedNodeIds(initialExpandedNodeIds)
  }, [sourceNodeId, initialExpandedNodeIds])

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
    (node: ComponentTreeNodeSchema): boolean =>
      node.kind !== 'component-tree-root' &&
      (selection.treeNodeIds.includes(node.id) ||
        getCommonBindingProperties(assembly, [...selectedModels, getComponentTreeModel(node)]).length > 0),
    [selection.treeNodeIds, selectedModels, assembly],
  )
  const isOpeningNodeSelectable = useCallback(
    (node: PocketOpeningTreeNodeSchema): boolean =>
      node.kind === 'pocket-opening' &&
      (selection.treeNodeIds.includes(node.id) ||
        getCommonBindingProperties(assembly, [...selectedModels, node.opening]).length > 0),
    [selection.treeNodeIds, selectedModels, assembly],
  )

  const getModelBindingBadge = useCallback(
    (model: ModelObjectSchema): IconType | undefined => {
      const accessor = accessors.assembly(assembly)
      return accessor.binding.byModel(model.id).length > 0 ? PiLinkSimpleHorizontalBold : undefined
    },
    [assembly],
  )

  const getComponentBindingBadge = useCallback(
    (node: ComponentTreeNodeSchema): IconType | undefined =>
      node.kind === 'component-tree-root' ? undefined : getModelBindingBadge(getComponentTreeModel(node)),
    [getModelBindingBadge],
  )

  const getPocketOpeningBindingBadge = useCallback(
    (node: PocketOpeningTreeItemNodeSchema): IconType | undefined => getModelBindingBadge(node.opening),
    [getModelBindingBadge],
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
              accessor={accessor}
              selection={selection.treeNodeIds}
              onSelectionChange={handleSelectionChange}
              selectionMode="multiple"
              isNodeSelectable={isComponentNodeSelectable}
              expandedNodeIds={expandedNodeIds}
              onExpandedChange={setExpandedNodeIds}
              hasDragAndDrop={false}
              isComputing={false}
              getIconBadge={getComponentBindingBadge}
            />
          ) : (
            <PocketOpeningTree
              collection={openingTree}
              accessor={accessor}
              selection={selection.treeNodeIds}
              onSelectionChange={handleSelectionChange}
              selectionMode="multiple"
              isNodeSelectable={isOpeningNodeSelectable}
              hasDragAndDrop={false}
              getIconBadge={getPocketOpeningBindingBadge}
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

const getComponentTreeModel = (
  node: Exclude<ComponentTreeNodeSchema, ComponentTreeRootNodeSchema>,
): ModelObjectSchema => {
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

const getSourceNodeId = (source: ModelObjectSchema): AssemblyItemSelectionIdSchema => {
  if (narrowers.is.component(source)) {
    return treeNodeIdFactory.components.component(source)
  }
  if (narrowers.is.hole(source)) {
    return treeNodeIdFactory.components.hole(source.id)
  }
  if (narrowers.is.stitchLine(source)) {
    return treeNodeIdFactory.components.stitchLine(source)
  }
  if (narrowers.is.pocketOpening(source)) {
    return treeNodeIdFactory.pocketOpenings.pocketOpening(source)
  }
  throw new Error('Pocket item binding fields are not supported')
}
