import { useCallback, useMemo } from 'react'
import { useEditorContext } from '../contexts/EditorContext'
import { addBinding as addBindingPure } from '../operations/assembly/addBinding'
import { addBindingFields as addBindingFieldsPure } from '../operations/assembly/addBindingFields'
import { addBindings as addBindingsPure } from '../operations/assembly/addBindings'
import { addComponent as addComponentPure } from '../operations/assembly/addComponent'
import { addComponents as addComponentsPure } from '../operations/assembly/addComponents'
import { addHole as addHolePure } from '../operations/assembly/addHole'
import { addPocketItem as addPocketItemPure } from '../operations/assembly/addPocketItem'
import { addPocketOpening as addPocketOpeningPure } from '../operations/assembly/addPocketOpening'
import { addStitchLine as addStitchLinePure } from '../operations/assembly/addStitchLine'
import { attachPocketOpening as attachPocketOpeningPure } from '../operations/assembly/attachPocketOpening'
import { cloneComponent as cloneComponentPure } from '../operations/assembly/cloneComponent'
import { cloneHole as cloneHolePure } from '../operations/assembly/cloneHole'
import { clonePocketItem as clonePocketItemPure } from '../operations/assembly/clonePocketItem'
import { clonePocketOpening as clonePocketOpeningPure } from '../operations/assembly/clonePocketOpening'
import { cloneStitchLine as cloneStitchLinePure } from '../operations/assembly/cloneStitchLine'
import { deleteBinding as deleteBindingPure } from '../operations/assembly/deleteBinding'
import { deleteBindingField as deleteBindingFieldPure } from '../operations/assembly/deleteBindingField'
import { deleteComponent as deleteComponentPure } from '../operations/assembly/deleteComponent'
import { deleteHole as deleteHolePure } from '../operations/assembly/deleteHole'
import { deleteModelBindingFields as deleteModelBindingFieldsPure } from '../operations/assembly/deleteModelBindingFields'
import { deletePocketItem as deletePocketItemPure } from '../operations/assembly/deletePocketItem'
import { deletePocketOpening as deletePocketOpeningPure } from '../operations/assembly/deletePocketOpening'
import { deleteStitchLine as deleteStitchLinePure } from '../operations/assembly/deleteStitchLine'
import { editBindings as editBindingsPure } from '../operations/assembly/editBindings'
import { flip as flipPure } from '../operations/assembly/flip'
import { insertPocketItem as insertPocketItemPure } from '../operations/assembly/insertPocketItem'
import { moveComponent as moveComponentPure } from '../operations/assembly/moveComponent'
import { moveHole as moveHolePure } from '../operations/assembly/moveHole'
import { moveStitchLine as moveStitchLinePure } from '../operations/assembly/moveStitchLine'
import { removePocketItem as removePocketItemPure } from '../operations/assembly/removePocketItem'
import { rotatePocketItem as rotatePocketItemPure } from '../operations/assembly/rotatePocketItem'
import { setCornerRadiusBinding as setCornerRadiusBindingPure } from '../operations/assembly/setCornerRadiusBinding'
import { setDefaultPocketOpening as setDefaultPocketOpeningPure } from '../operations/assembly/setDefaultPocketOpening'
import { setStretchBinding as setStretchBindingPure } from '../operations/assembly/setStretchBinding'
import { updateComponent as updateComponentPure } from '../operations/assembly/updateComponent'
import { updateHole as updateHolePure } from '../operations/assembly/updateHole'
import { updatePocketItem as updatePocketItemPure } from '../operations/assembly/updatePocketItem'
import { updatePocketOpening as updatePocketOpeningPure } from '../operations/assembly/updatePocketOpening'
import { updateStitchLine as updateStitchLinePure } from '../operations/assembly/updateStitchLine'
import type { ReadonlyModelObjectFactorySchema } from '../schemas/factory'
import type { IdGeneratorSchema, NameGeneratorSchema } from '../schemas/idGenerator'
import type {
  AddBindingFieldsOperationResultSchema,
  AddBindingFieldsParamsSchema,
  AddBindingOperationResultSchema,
  AddBindingParamsSchema,
  AddBindingsOperationResultSchema,
  AddBindingsParamsSchema,
  AddComponentOperationResultSchema,
  AddComponentParamsSchema,
  AddComponentsOperationResultSchema,
  AddComponentsParamsSchema,
  AddHoleOperationResultSchema,
  AddHoleParamsSchema,
  AddPocketItemOperationResultSchema,
  AddPocketItemParamsSchema,
  AddPocketOpeningOperationResultSchema,
  AddPocketOpeningParamsSchema,
  AddStitchLineOperationResultSchema,
  AddStitchLineParamsSchema,
  AssemblyHistoryThrottleKeySchema,
  AssemblyOperationResultSchema,
  AssemblyOperationSchema,
  AttachPocketOpeningOperationResultSchema,
  AttachPocketOpeningParamsSchema,
  BaseAssemblyOperationParamsSchema,
  CloneComponentOperationResultSchema,
  CloneComponentParamsSchema,
  CloneHoleOperationResultSchema,
  CloneHoleParamsSchema,
  ClonePocketItemOperationResultSchema,
  ClonePocketItemParamsSchema,
  ClonePocketOpeningOperationResultSchema,
  ClonePocketOpeningParamsSchema,
  CloneStitchLineOperationResultSchema,
  CloneStitchLineParamsSchema,
  DeleteBindingFieldOperationResultSchema,
  DeleteBindingFieldParamsSchema,
  DeleteBindingOperationResultSchema,
  DeleteBindingParamsSchema,
  DeleteComponentOperationResultSchema,
  DeleteComponentParamsSchema,
  DeleteHoleOperationResultSchema,
  DeleteHoleParamsSchema,
  DeleteModelBindingFieldsOperationResultSchema,
  DeleteModelBindingFieldsParamsSchema,
  DeletePocketItemOperationResultSchema,
  DeletePocketItemParamsSchema,
  DeletePocketOpeningOperationResultSchema,
  DeletePocketOpeningParamsSchema,
  DeleteStitchLineOperationResultSchema,
  DeleteStitchLineParamsSchema,
  EditBindingsOperationResultSchema,
  EditBindingsParamsSchema,
  FlipOperationResultSchema,
  FlipParamsSchema,
  InsertPocketItemOperationResultSchema,
  InsertPocketItemParamsSchema,
  MoveComponentOperationResultSchema,
  MoveComponentParamsSchema,
  MoveHoleOperationResultSchema,
  MoveHoleParamsSchema,
  MoveStitchLineOperationResultSchema,
  MoveStitchLineParamsSchema,
  RemovePocketItemOperationResultSchema,
  RemovePocketItemParamsSchema,
  RotatePocketItemOperationResultSchema,
  RotatePocketItemParamsSchema,
  SetCornerRadiusBindingOperationResultSchema,
  SetCornerRadiusBindingParamsSchema,
  SetDefaultPocketOpeningOperationResultSchema,
  SetDefaultPocketOpeningParamsSchema,
  SetStretchBindingOperationResultSchema,
  SetStretchBindingParamsSchema,
  UpdateComponentOperationResultSchema,
  UpdateComponentParamsSchema,
  UpdateHoleOperationResultSchema,
  UpdateHoleParamsSchema,
  UpdatePocketItemOperationResultSchema,
  UpdatePocketItemParamsSchema,
  UpdatePocketOpeningOperationResultSchema,
  UpdatePocketOpeningParamsSchema,
  UpdateStitchLineOperationResultSchema,
  UpdateStitchLineParamsSchema,
} from '../schemas/operations'
import type { ProjectSchema } from '../schemas/project'
import type { AssemblySchema } from '../schemas/subProject'
import { accessors } from '../utils/accessors'
import { ModelObjectFactory } from '../utils/factory/ModelObjectFactory'
import { NameGenerator } from '../utils/factory/NameGenerator'
import { ReadonlyModelObjectFactory } from '../utils/factory/ReadonlyModelObjectFactory'
import { isDefined } from '../utils/isDefined'
import { narrowers } from '../utils/narrowers'
import { IdGenerator } from '../utils/random/IdGenerator'
import { useGlobalSettings } from './useGlobalSettings'
import { useSubProjectHistory } from './useSubProjectHistory'
import { useTranslation } from './useTranslation'

export type UseAssemblyOperationsOutput = {
  addComponent: (params: AddComponentParamsSchema) => AddComponentOperationResultSchema
  addComponents: (params: AddComponentsParamsSchema) => AddComponentsOperationResultSchema
  addBinding: (params: AddBindingParamsSchema) => AddBindingOperationResultSchema
  addBindings: (params: AddBindingsParamsSchema) => AddBindingsOperationResultSchema
  editBindings: (params: EditBindingsParamsSchema) => EditBindingsOperationResultSchema
  addBindingFields: (params: AddBindingFieldsParamsSchema) => AddBindingFieldsOperationResultSchema
  addHole: (params: AddHoleParamsSchema) => AddHoleOperationResultSchema
  addPocketItem: (params: AddPocketItemParamsSchema) => AddPocketItemOperationResultSchema
  addPocketOpening: (params: AddPocketOpeningParamsSchema) => AddPocketOpeningOperationResultSchema
  addStitchLine: (params: AddStitchLineParamsSchema) => AddStitchLineOperationResultSchema
  attachPocketOpening: (params: AttachPocketOpeningParamsSchema) => AttachPocketOpeningOperationResultSchema
  cloneComponent: (params: CloneComponentParamsSchema) => CloneComponentOperationResultSchema
  cloneHole: (params: CloneHoleParamsSchema) => CloneHoleOperationResultSchema
  clonePocketItem: (params: ClonePocketItemParamsSchema) => ClonePocketItemOperationResultSchema
  rotatePocketItem: (params: RotatePocketItemParamsSchema) => RotatePocketItemOperationResultSchema
  cloneStitchLine: (params: CloneStitchLineParamsSchema) => CloneStitchLineOperationResultSchema
  clonePocketOpening: (params: ClonePocketOpeningParamsSchema) => ClonePocketOpeningOperationResultSchema
  deleteComponent: (params: DeleteComponentParamsSchema) => DeleteComponentOperationResultSchema
  deleteHole: (params: DeleteHoleParamsSchema) => DeleteHoleOperationResultSchema
  deleteStitchLine: (params: DeleteStitchLineParamsSchema) => DeleteStitchLineOperationResultSchema
  deletePocketItem: (params: DeletePocketItemParamsSchema) => DeletePocketItemOperationResultSchema
  insertPocketItem: (params: InsertPocketItemParamsSchema) => InsertPocketItemOperationResultSchema
  removePocketItem: (params: RemovePocketItemParamsSchema) => RemovePocketItemOperationResultSchema
  deletePocketOpening: (params: DeletePocketOpeningParamsSchema) => DeletePocketOpeningOperationResultSchema
  deleteBinding: (params: DeleteBindingParamsSchema) => DeleteBindingOperationResultSchema
  deleteBindingField: (params: DeleteBindingFieldParamsSchema) => DeleteBindingFieldOperationResultSchema
  deleteModelBindingFields: (
    params: DeleteModelBindingFieldsParamsSchema,
  ) => DeleteModelBindingFieldsOperationResultSchema
  setCornerRadiusBinding: (params: SetCornerRadiusBindingParamsSchema) => SetCornerRadiusBindingOperationResultSchema
  setDefaultPocketOpening: (params: SetDefaultPocketOpeningParamsSchema) => SetDefaultPocketOpeningOperationResultSchema
  setStretchBinding: (params: SetStretchBindingParamsSchema) => SetStretchBindingOperationResultSchema
  moveComponent: (params: MoveComponentParamsSchema) => MoveComponentOperationResultSchema
  moveHole: (params: MoveHoleParamsSchema) => MoveHoleOperationResultSchema
  moveStitchLine: (params: MoveStitchLineParamsSchema) => MoveStitchLineOperationResultSchema
  updateComponent: (params: UpdateComponentParamsSchema) => UpdateComponentOperationResultSchema
  updateHole: (params: UpdateHoleParamsSchema) => UpdateHoleOperationResultSchema
  updateStitchLine: (params: UpdateStitchLineParamsSchema) => UpdateStitchLineOperationResultSchema
  updatePocketItem: (params: UpdatePocketItemParamsSchema) => UpdatePocketItemOperationResultSchema
  updatePocketOpening: (params: UpdatePocketOpeningParamsSchema) => UpdatePocketOpeningOperationResultSchema
  flip: (params: FlipParamsSchema) => FlipOperationResultSchema
}

export const useAssemblyOperations = (assemblyId: string): UseAssemblyOperationsOutput => {
  const { project, setProject } = useEditorContext()
  const { settings } = useGlobalSettings()
  const { recordChange, recordThrottledChange: recordThrottledUpdate } = useSubProjectHistory()
  const { t } = useTranslation()
  const idGenerator = useMemo<IdGeneratorSchema>(() => new IdGenerator(), [])
  const nameGenerator = useMemo<NameGeneratorSchema>(() => new NameGenerator(t), [t])
  const readonlyFactory = useMemo<ReadonlyModelObjectFactorySchema>(
    () => new ReadonlyModelObjectFactory(idGenerator, nameGenerator),
    [idGenerator, nameGenerator],
  )

  const createBaseOperationParams = useCallback(
    (project: ProjectSchema, assembly: AssemblySchema): BaseAssemblyOperationParamsSchema => ({
      project,
      assembly,
      settings,
      t,
      id: idGenerator,
      name: nameGenerator,
      factory: new ModelObjectFactory(idGenerator, nameGenerator),
      readonlyFactory,
    }),
    [settings, t, idGenerator, nameGenerator, readonlyFactory],
  )

  const executeOperation = useCallback(
    <Params, Result extends AssemblyOperationResultSchema>(
      operation: AssemblyOperationSchema<Params, Result>,
      params: NoInfer<Params>,
    ): Result => {
      const currentProject = ensureProject(project)
      const currentAssembly = narrowers.assert.assembly(accessors.project(currentProject).subProject(assemblyId))
      const result = operation(createBaseOperationParams(currentProject, currentAssembly), params)
      if (result.assembly === currentAssembly) {
        return result
      }
      recordChange(currentAssembly)
      setProject({
        ...currentProject,
        subProjects: currentProject.subProjects.map((candidate) =>
          candidate.id === assemblyId ? result.assembly : candidate,
        ),
      })
      return result
    },
    [project, assemblyId, createBaseOperationParams, recordChange, setProject],
  )

  const executeThrottledOperation = useCallback(
    <Params, Result extends AssemblyOperationResultSchema>(
      operation: AssemblyOperationSchema<Params, Result>,
      params: NoInfer<Params>,
      throttleKey: AssemblyHistoryThrottleKeySchema,
    ): Result => {
      const currentProject = ensureProject(project)
      const currentAssembly = narrowers.assert.assembly(accessors.project(currentProject).subProject(assemblyId))
      const result = operation(createBaseOperationParams(currentProject, currentAssembly), params)
      if (result.assembly === currentAssembly) {
        return result
      }
      recordThrottledUpdate(throttleKey, currentAssembly)
      setProject({
        ...currentProject,
        subProjects: currentProject.subProjects.map((candidate) =>
          candidate.id === assemblyId ? result.assembly : candidate,
        ),
      })
      return result
    },
    [project, assemblyId, createBaseOperationParams, recordThrottledUpdate, setProject],
  )

  const addComponent = useCallback(
    (params: AddComponentParamsSchema): AddComponentOperationResultSchema => executeOperation(addComponentPure, params),
    [executeOperation],
  )

  const addComponents = useCallback(
    (params: AddComponentsParamsSchema): AddComponentsOperationResultSchema =>
      executeOperation(addComponentsPure, params),
    [executeOperation],
  )

  const addBinding = useCallback(
    (params: AddBindingParamsSchema): AddBindingOperationResultSchema => executeOperation(addBindingPure, params),
    [executeOperation],
  )

  const addBindings = useCallback(
    (params: AddBindingsParamsSchema): AddBindingsOperationResultSchema => executeOperation(addBindingsPure, params),
    [executeOperation],
  )

  const addBindingFields = useCallback(
    (params: AddBindingFieldsParamsSchema): AddBindingFieldsOperationResultSchema =>
      executeOperation(addBindingFieldsPure, params),
    [executeOperation],
  )

  const editBindings = useCallback(
    (params: EditBindingsParamsSchema): EditBindingsOperationResultSchema => executeOperation(editBindingsPure, params),
    [executeOperation],
  )

  const addHole = useCallback(
    (params: AddHoleParamsSchema): AddHoleOperationResultSchema => executeOperation(addHolePure, params),
    [executeOperation],
  )

  const addPocketItem = useCallback(
    (params: AddPocketItemParamsSchema): AddPocketItemOperationResultSchema =>
      executeOperation(addPocketItemPure, params),
    [executeOperation],
  )

  const addPocketOpening = useCallback(
    (params: AddPocketOpeningParamsSchema): AddPocketOpeningOperationResultSchema =>
      executeOperation(addPocketOpeningPure, params),
    [executeOperation],
  )

  const addStitchLine = useCallback(
    (params: AddStitchLineParamsSchema): AddStitchLineOperationResultSchema =>
      executeOperation(addStitchLinePure, params),
    [executeOperation],
  )

  const cloneComponent = useCallback(
    (params: CloneComponentParamsSchema): CloneComponentOperationResultSchema =>
      executeOperation(cloneComponentPure, params),
    [executeOperation],
  )

  const cloneHole = useCallback(
    (params: CloneHoleParamsSchema): CloneHoleOperationResultSchema => executeOperation(cloneHolePure, params),
    [executeOperation],
  )

  const cloneStitchLine = useCallback(
    (params: CloneStitchLineParamsSchema): CloneStitchLineOperationResultSchema =>
      executeOperation(cloneStitchLinePure, params),
    [executeOperation],
  )

  const clonePocketItem = useCallback(
    (params: ClonePocketItemParamsSchema): ClonePocketItemOperationResultSchema =>
      executeOperation(clonePocketItemPure, params),
    [executeOperation],
  )

  const rotatePocketItem = useCallback(
    (params: RotatePocketItemParamsSchema): RotatePocketItemOperationResultSchema =>
      executeOperation(rotatePocketItemPure, params),
    [executeOperation],
  )

  const clonePocketOpening = useCallback(
    (params: ClonePocketOpeningParamsSchema): ClonePocketOpeningOperationResultSchema =>
      executeOperation(clonePocketOpeningPure, params),
    [executeOperation],
  )

  const deleteComponent = useCallback(
    (params: DeleteComponentParamsSchema): DeleteComponentOperationResultSchema =>
      executeOperation(deleteComponentPure, params),
    [executeOperation],
  )

  const deleteHole = useCallback(
    (params: DeleteHoleParamsSchema): DeleteHoleOperationResultSchema => executeOperation(deleteHolePure, params),
    [executeOperation],
  )

  const deleteStitchLine = useCallback(
    (params: DeleteStitchLineParamsSchema): DeleteStitchLineOperationResultSchema =>
      executeOperation(deleteStitchLinePure, params),
    [executeOperation],
  )

  const deletePocketItem = useCallback(
    (params: DeletePocketItemParamsSchema): DeletePocketItemOperationResultSchema =>
      executeOperation(deletePocketItemPure, params),
    [executeOperation],
  )

  const insertPocketItem = useCallback(
    (params: InsertPocketItemParamsSchema): InsertPocketItemOperationResultSchema =>
      executeOperation(insertPocketItemPure, params),
    [executeOperation],
  )

  const removePocketItem = useCallback(
    (params: RemovePocketItemParamsSchema): RemovePocketItemOperationResultSchema =>
      executeOperation(removePocketItemPure, params),
    [executeOperation],
  )

  const deletePocketOpening = useCallback(
    (params: DeletePocketOpeningParamsSchema): DeletePocketOpeningOperationResultSchema =>
      executeOperation(deletePocketOpeningPure, params),
    [executeOperation],
  )

  const deleteBinding = useCallback(
    (params: DeleteBindingParamsSchema): DeleteBindingOperationResultSchema =>
      executeOperation(deleteBindingPure, params),
    [executeOperation],
  )

  const deleteBindingField = useCallback(
    (params: DeleteBindingFieldParamsSchema): DeleteBindingFieldOperationResultSchema =>
      executeOperation(deleteBindingFieldPure, params),
    [executeOperation],
  )

  const deleteModelBindingFields = useCallback(
    (params: DeleteModelBindingFieldsParamsSchema): DeleteModelBindingFieldsOperationResultSchema =>
      executeOperation(deleteModelBindingFieldsPure, params),
    [executeOperation],
  )

  const setCornerRadiusBinding = useCallback(
    (params: SetCornerRadiusBindingParamsSchema): SetCornerRadiusBindingOperationResultSchema =>
      executeOperation(setCornerRadiusBindingPure, params),
    [executeOperation],
  )

  const setStretchBinding = useCallback(
    (params: SetStretchBindingParamsSchema): SetStretchBindingOperationResultSchema =>
      executeOperation(setStretchBindingPure, params),
    [executeOperation],
  )

  const attachPocketOpening = useCallback(
    (params: AttachPocketOpeningParamsSchema): AttachPocketOpeningOperationResultSchema =>
      executeOperation(attachPocketOpeningPure, params),
    [executeOperation],
  )

  const setDefaultPocketOpening = useCallback(
    (params: SetDefaultPocketOpeningParamsSchema): SetDefaultPocketOpeningOperationResultSchema =>
      executeOperation(setDefaultPocketOpeningPure, params),
    [executeOperation],
  )

  const moveComponent = useCallback(
    (params: MoveComponentParamsSchema): MoveComponentOperationResultSchema =>
      executeOperation(moveComponentPure, params),
    [executeOperation],
  )

  const moveHole = useCallback(
    (params: MoveHoleParamsSchema): MoveHoleOperationResultSchema => executeOperation(moveHolePure, params),
    [executeOperation],
  )

  const moveStitchLine = useCallback(
    (params: MoveStitchLineParamsSchema): MoveStitchLineOperationResultSchema =>
      executeOperation(moveStitchLinePure, params),
    [executeOperation],
  )

  const updateComponent = useCallback(
    (params: UpdateComponentParamsSchema): UpdateComponentOperationResultSchema =>
      executeThrottledOperation(updateComponentPure, params, `component:${params.component.id}`),
    [executeThrottledOperation],
  )

  const updateHole = useCallback(
    (params: UpdateHoleParamsSchema): UpdateHoleOperationResultSchema =>
      executeThrottledOperation(updateHolePure, params, `hole:${params.hole.id}`),
    [executeThrottledOperation],
  )

  const updateStitchLine = useCallback(
    (params: UpdateStitchLineParamsSchema): UpdateStitchLineOperationResultSchema =>
      executeThrottledOperation(updateStitchLinePure, params, `stitch-line:${params.stitchLine.id}`),
    [executeThrottledOperation],
  )

  const updatePocketItem = useCallback(
    (params: UpdatePocketItemParamsSchema): UpdatePocketItemOperationResultSchema =>
      executeThrottledOperation(updatePocketItemPure, params, `pocket-item:${params.pocketItem.id}`),
    [executeThrottledOperation],
  )

  const updatePocketOpening = useCallback(
    (params: UpdatePocketOpeningParamsSchema): UpdatePocketOpeningOperationResultSchema =>
      executeThrottledOperation(updatePocketOpeningPure, params, `opening:${params.opening.id}`),
    [executeThrottledOperation],
  )

  const flip = useCallback(
    (params: FlipParamsSchema): FlipOperationResultSchema => executeOperation(flipPure, params),
    [executeOperation],
  )

  return useMemo<UseAssemblyOperationsOutput>(
    () => ({
      addComponent,
      addComponents,
      addBinding,
      addBindings,
      editBindings,
      addBindingFields,
      addHole,
      addPocketItem,
      addPocketOpening,
      addStitchLine,
      attachPocketOpening,
      cloneComponent,
      cloneHole,
      cloneStitchLine,
      clonePocketItem,
      rotatePocketItem,
      clonePocketOpening,
      deleteComponent,
      deleteHole,
      deleteStitchLine,
      deletePocketItem,
      insertPocketItem,
      removePocketItem,
      deletePocketOpening,
      deleteBinding,
      deleteBindingField,
      deleteModelBindingFields,
      setCornerRadiusBinding,
      setDefaultPocketOpening,
      setStretchBinding,
      moveComponent,
      moveHole,
      moveStitchLine,
      updateComponent,
      updateHole,
      updateStitchLine,
      updatePocketItem,
      updatePocketOpening,
      flip,
    }),
    [
      addComponent,
      addComponents,
      addBinding,
      addBindings,
      editBindings,
      addBindingFields,
      addHole,
      addPocketItem,
      addPocketOpening,
      addStitchLine,
      attachPocketOpening,
      cloneComponent,
      cloneHole,
      cloneStitchLine,
      clonePocketItem,
      rotatePocketItem,
      clonePocketOpening,
      deleteComponent,
      deleteHole,
      deleteStitchLine,
      deletePocketItem,
      insertPocketItem,
      removePocketItem,
      deletePocketOpening,
      deleteBinding,
      deleteBindingField,
      deleteModelBindingFields,
      setCornerRadiusBinding,
      setDefaultPocketOpening,
      setStretchBinding,
      moveComponent,
      moveHole,
      moveStitchLine,
      updateComponent,
      updateHole,
      updateStitchLine,
      updatePocketItem,
      updatePocketOpening,
      flip,
    ],
  )
}

const ensureProject = (project: ProjectSchema | undefined): ProjectSchema => {
  if (!isDefined(project)) {
    throw new Error('A valid project is required')
  }
  return project
}
