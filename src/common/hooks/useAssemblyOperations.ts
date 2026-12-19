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
  AddBindingFieldsParamsSchema,
  AddBindingParamsSchema,
  AddBindingsParamsSchema,
  AddComponentParamsSchema,
  AddComponentsParamsSchema,
  AddHoleParamsSchema,
  AddPocketItemParamsSchema,
  AddPocketOpeningParamsSchema,
  AddStitchLineParamsSchema,
  AssemblyHistoryThrottleKeySchema,
  AssemblyOperationSchema,
  AttachPocketOpeningParamsSchema,
  BaseAssemblyOperationParamsSchema,
  CloneComponentParamsSchema,
  CloneHoleParamsSchema,
  ClonePocketItemParamsSchema,
  ClonePocketOpeningParamsSchema,
  CloneStitchLineParamsSchema,
  DeleteBindingFieldParamsSchema,
  DeleteBindingParamsSchema,
  DeleteComponentParamsSchema,
  DeleteHoleParamsSchema,
  DeleteModelBindingFieldsParamsSchema,
  DeletePocketItemParamsSchema,
  DeletePocketOpeningParamsSchema,
  DeleteStitchLineParamsSchema,
  EditBindingsParamsSchema,
  FlipParamsSchema,
  InsertPocketItemParamsSchema,
  MoveComponentParamsSchema,
  MoveHoleParamsSchema,
  MoveStitchLineParamsSchema,
  RemovePocketItemParamsSchema,
  RotatePocketItemParamsSchema,
  SetCornerRadiusBindingParamsSchema,
  SetDefaultPocketOpeningParamsSchema,
  SetStretchBindingParamsSchema,
  UpdateComponentParamsSchema,
  UpdateHoleParamsSchema,
  UpdatePocketItemParamsSchema,
  UpdatePocketOpeningParamsSchema,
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
  addComponent: (params: AddComponentParamsSchema) => void
  addComponents: (params: AddComponentsParamsSchema) => void
  addBinding: (params: AddBindingParamsSchema) => void
  addBindings: (params: AddBindingsParamsSchema) => void
  editBindings: (params: EditBindingsParamsSchema) => void
  addBindingFields: (params: AddBindingFieldsParamsSchema) => void
  addHole: (params: AddHoleParamsSchema) => void
  addPocketItem: (params: AddPocketItemParamsSchema) => void
  addPocketOpening: (params: AddPocketOpeningParamsSchema) => void
  addStitchLine: (params: AddStitchLineParamsSchema) => void
  attachPocketOpening: (params: AttachPocketOpeningParamsSchema) => void
  cloneComponent: (params: CloneComponentParamsSchema) => void
  cloneHole: (params: CloneHoleParamsSchema) => void
  clonePocketItem: (params: ClonePocketItemParamsSchema) => void
  rotatePocketItem: (params: RotatePocketItemParamsSchema) => void
  cloneStitchLine: (params: CloneStitchLineParamsSchema) => void
  clonePocketOpening: (params: ClonePocketOpeningParamsSchema) => void
  deleteComponent: (params: DeleteComponentParamsSchema) => void
  deleteHole: (params: DeleteHoleParamsSchema) => void
  deleteStitchLine: (params: DeleteStitchLineParamsSchema) => void
  deletePocketItem: (params: DeletePocketItemParamsSchema) => void
  insertPocketItem: (params: InsertPocketItemParamsSchema) => void
  removePocketItem: (params: RemovePocketItemParamsSchema) => void
  deletePocketOpening: (params: DeletePocketOpeningParamsSchema) => void
  deleteBinding: (params: DeleteBindingParamsSchema) => void
  deleteBindingField: (params: DeleteBindingFieldParamsSchema) => void
  deleteModelBindingFields: (params: DeleteModelBindingFieldsParamsSchema) => void
  setCornerRadiusBinding: (params: SetCornerRadiusBindingParamsSchema) => void
  setDefaultPocketOpening: (params: SetDefaultPocketOpeningParamsSchema) => void
  setStretchBinding: (params: SetStretchBindingParamsSchema) => void
  moveComponent: (params: MoveComponentParamsSchema) => void
  moveHole: (params: MoveHoleParamsSchema) => void
  moveStitchLine: (params: MoveStitchLineParamsSchema) => void
  updateComponent: (params: UpdateComponentParamsSchema) => void
  updateHole: (params: UpdateHoleParamsSchema) => void
  updateStitchLine: (params: UpdateStitchLineParamsSchema) => void
  updatePocketItem: (params: UpdatePocketItemParamsSchema) => void
  updatePocketOpening: (params: UpdatePocketOpeningParamsSchema) => void
  flip: (params: FlipParamsSchema) => void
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
    <Params>(operation: AssemblyOperationSchema<Params>, params: NoInfer<Params>): void => {
      const currentProject = ensureProject(project)
      const currentAssembly = narrowers.assert.assembly(accessors.project(currentProject).subProject(assemblyId))
      const updated = operation(createBaseOperationParams(currentProject, currentAssembly), params)
      if (updated === currentAssembly) {
        return
      }
      recordChange(currentAssembly)
      setProject({
        ...currentProject,
        subProjects: currentProject.subProjects.map((candidate) => (candidate.id === assemblyId ? updated : candidate)),
      })
    },
    [project, assemblyId, createBaseOperationParams, recordChange, setProject],
  )

  const executeThrottledOperation = useCallback(
    <Params>(
      operation: AssemblyOperationSchema<Params>,
      params: NoInfer<Params>,
      throttleKey: AssemblyHistoryThrottleKeySchema,
    ): void => {
      const currentProject = ensureProject(project)
      const currentAssembly = narrowers.assert.assembly(accessors.project(currentProject).subProject(assemblyId))
      const updated = operation(createBaseOperationParams(currentProject, currentAssembly), params)
      if (updated === currentAssembly) {
        return
      }
      recordThrottledUpdate(throttleKey, currentAssembly)
      setProject({
        ...currentProject,
        subProjects: currentProject.subProjects.map((candidate) => (candidate.id === assemblyId ? updated : candidate)),
      })
    },
    [project, assemblyId, createBaseOperationParams, recordThrottledUpdate, setProject],
  )

  const addComponent = useCallback(
    (params: AddComponentParamsSchema): void => {
      executeOperation(addComponentPure, params)
    },
    [executeOperation],
  )

  const addComponents = useCallback(
    (params: AddComponentsParamsSchema): void => {
      executeOperation(addComponentsPure, params)
    },
    [executeOperation],
  )

  const addBinding = useCallback(
    (params: AddBindingParamsSchema): void => {
      executeOperation(addBindingPure, params)
    },
    [executeOperation],
  )

  const addBindings = useCallback(
    (params: AddBindingsParamsSchema): void => {
      executeOperation(addBindingsPure, params)
    },
    [executeOperation],
  )

  const addBindingFields = useCallback(
    (params: AddBindingFieldsParamsSchema): void => {
      executeOperation(addBindingFieldsPure, params)
    },
    [executeOperation],
  )

  const editBindings = useCallback(
    (params: EditBindingsParamsSchema): void => {
      executeOperation(editBindingsPure, params)
    },
    [executeOperation],
  )

  const addHole = useCallback(
    (params: AddHoleParamsSchema): void => {
      executeOperation(addHolePure, params)
    },
    [executeOperation],
  )

  const addPocketItem = useCallback(
    (params: AddPocketItemParamsSchema): void => {
      executeOperation(addPocketItemPure, params)
    },
    [executeOperation],
  )

  const addPocketOpening = useCallback(
    (params: AddPocketOpeningParamsSchema): void => {
      executeOperation(addPocketOpeningPure, params)
    },
    [executeOperation],
  )

  const addStitchLine = useCallback(
    (params: AddStitchLineParamsSchema): void => {
      executeOperation(addStitchLinePure, params)
    },
    [executeOperation],
  )

  const cloneComponent = useCallback(
    (params: CloneComponentParamsSchema): void => {
      executeOperation(cloneComponentPure, params)
    },
    [executeOperation],
  )

  const cloneHole = useCallback(
    (params: CloneHoleParamsSchema): void => {
      executeOperation(cloneHolePure, params)
    },
    [executeOperation],
  )

  const cloneStitchLine = useCallback(
    (params: CloneStitchLineParamsSchema): void => {
      executeOperation(cloneStitchLinePure, params)
    },
    [executeOperation],
  )

  const clonePocketItem = useCallback(
    (params: ClonePocketItemParamsSchema): void => {
      executeOperation(clonePocketItemPure, params)
    },
    [executeOperation],
  )

  const rotatePocketItem = useCallback(
    (params: RotatePocketItemParamsSchema): void => {
      executeOperation(rotatePocketItemPure, params)
    },
    [executeOperation],
  )

  const clonePocketOpening = useCallback(
    (params: ClonePocketOpeningParamsSchema): void => {
      executeOperation(clonePocketOpeningPure, params)
    },
    [executeOperation],
  )

  const deleteComponent = useCallback(
    (params: DeleteComponentParamsSchema): void => {
      executeOperation(deleteComponentPure, params)
    },
    [executeOperation],
  )

  const deleteHole = useCallback(
    (params: DeleteHoleParamsSchema): void => {
      executeOperation(deleteHolePure, params)
    },
    [executeOperation],
  )

  const deleteStitchLine = useCallback(
    (params: DeleteStitchLineParamsSchema): void => {
      executeOperation(deleteStitchLinePure, params)
    },
    [executeOperation],
  )

  const deletePocketItem = useCallback(
    (params: DeletePocketItemParamsSchema): void => {
      executeOperation(deletePocketItemPure, params)
    },
    [executeOperation],
  )

  const insertPocketItem = useCallback(
    (params: InsertPocketItemParamsSchema): void => {
      executeOperation(insertPocketItemPure, params)
    },
    [executeOperation],
  )

  const removePocketItem = useCallback(
    (params: RemovePocketItemParamsSchema): void => {
      executeOperation(removePocketItemPure, params)
    },
    [executeOperation],
  )

  const deletePocketOpening = useCallback(
    (params: DeletePocketOpeningParamsSchema): void => {
      executeOperation(deletePocketOpeningPure, params)
    },
    [executeOperation],
  )

  const deleteBinding = useCallback(
    (params: DeleteBindingParamsSchema): void => {
      executeOperation(deleteBindingPure, params)
    },
    [executeOperation],
  )

  const deleteBindingField = useCallback(
    (params: DeleteBindingFieldParamsSchema): void => {
      executeOperation(deleteBindingFieldPure, params)
    },
    [executeOperation],
  )

  const deleteModelBindingFields = useCallback(
    (params: DeleteModelBindingFieldsParamsSchema): void => {
      executeOperation(deleteModelBindingFieldsPure, params)
    },
    [executeOperation],
  )

  const setCornerRadiusBinding = useCallback(
    (params: SetCornerRadiusBindingParamsSchema): void => {
      executeOperation(setCornerRadiusBindingPure, params)
    },
    [executeOperation],
  )

  const setStretchBinding = useCallback(
    (params: SetStretchBindingParamsSchema): void => {
      executeOperation(setStretchBindingPure, params)
    },
    [executeOperation],
  )

  const attachPocketOpening = useCallback(
    (params: AttachPocketOpeningParamsSchema): void => {
      executeOperation(attachPocketOpeningPure, params)
    },
    [executeOperation],
  )

  const setDefaultPocketOpening = useCallback(
    (params: SetDefaultPocketOpeningParamsSchema): void => {
      executeOperation(setDefaultPocketOpeningPure, params)
    },
    [executeOperation],
  )

  const moveComponent = useCallback(
    (params: MoveComponentParamsSchema): void => {
      executeOperation(moveComponentPure, params)
    },
    [executeOperation],
  )

  const moveHole = useCallback(
    (params: MoveHoleParamsSchema): void => {
      executeOperation(moveHolePure, params)
    },
    [executeOperation],
  )

  const moveStitchLine = useCallback(
    (params: MoveStitchLineParamsSchema): void => {
      executeOperation(moveStitchLinePure, params)
    },
    [executeOperation],
  )

  const updateComponent = useCallback(
    (params: UpdateComponentParamsSchema): void => {
      executeThrottledOperation(updateComponentPure, params, `component:${params.component.id}`)
    },
    [executeThrottledOperation],
  )

  const updateHole = useCallback(
    (params: UpdateHoleParamsSchema): void => {
      executeThrottledOperation(updateHolePure, params, `hole:${params.hole.id}`)
    },
    [executeThrottledOperation],
  )

  const updateStitchLine = useCallback(
    (params: UpdateStitchLineParamsSchema): void => {
      executeThrottledOperation(updateStitchLinePure, params, `stitch-line:${params.stitchLine.id}`)
    },
    [executeThrottledOperation],
  )

  const updatePocketItem = useCallback(
    (params: UpdatePocketItemParamsSchema): void => {
      executeThrottledOperation(updatePocketItemPure, params, `pocket-item:${params.pocketItem.id}`)
    },
    [executeThrottledOperation],
  )

  const updatePocketOpening = useCallback(
    (params: UpdatePocketOpeningParamsSchema): void => {
      executeThrottledOperation(updatePocketOpeningPure, params, `opening:${params.opening.id}`)
    },
    [executeThrottledOperation],
  )

  const flip = useCallback(
    (params: FlipParamsSchema): void => {
      executeOperation(flipPure, params)
    },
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
