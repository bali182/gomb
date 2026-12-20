import { useCallback, useMemo } from 'react'
import { useTranslation } from '../../hooks/useTranslation'
import { cloneActionsBySection } from '../../operations/assembly/utils/cloneComponentActions'
import type { CloneComponentSelection } from '../../operations/assembly/utils/cloneComponentSelection'
import type { AssemblyAccessorSchema } from '../../schemas/accessors'
import type { ComponentSchema } from '../../schemas/components'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type { CloneActionSchema, CloneComponentParamsSchema, CloneSectionKey } from '../../schemas/operations'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { PocketOpeningSchema } from '../../schemas/pocketOpening'
import type { CloneComponentDialogSectionTranslationSchema } from '../../schemas/translation'
import type { TranslationSchema } from '../../translations/translationSchema'
import { getModelPath } from '../../utils/getModelPath'
import { narrowers } from '../../utils/narrowers'
import { required } from '../../utils/required'
import { getBindingLabel } from '../binding-editors/bindingFieldUtils'
import type { CloneDialogRow, CloneHeaderOption, CloneModelPath, CloneOption, CloneSection } from './types'

export const useCloneComponentSections = (
  accessor: AssemblyAccessorSchema,
  params: CloneComponentParamsSchema,
  selection: CloneComponentSelection,
): CloneSection[] => {
  const { t } = useTranslation()

  const componentRows = useMemo<CloneDialogRow[]>(
    (): CloneDialogRow[] =>
      selection.components.map((row) => ({
        id: row.component.id,
        name: row.component.name,
        modelPaths: [
          {
            id: row.component.id,
            path: getModelPath(row.component, accessor)
              .filter(narrowers.is.component)
              .map((component) => component.name),
          },
        ],
        action: row.component.id === params.rootId ? 'clone' : (params.children[row.component.id]?.action ?? 'skip'),
        disabled: row.disabled,
        disabledActions: [],
      })),
    [selection.components, accessor, params.rootId, params.children],
  )

  const createModelRow = useCallback(
    (model: ModelObjectSchema): CloneDialogRow => ({
      id: model.id,
      name: model.name,
      modelPaths: [
        {
          id: model.id,
          path: getModelPath(model, accessor)
            .filter(narrowers.is.component)
            .map((component) => component.name),
        },
      ],
      action: narrowers.is.hole(model)
        ? (params.holes[model.id]?.action ?? 'clone')
        : (params.stitchLines[model.id]?.action ?? 'clone'),
      disabled: false,
      disabledActions: [],
    }),
    [accessor, params.holes, params.stitchLines],
  )

  const sections = useMemo<CloneSection[]>((): CloneSection[] => {
    return [
      createSection('children', t.dialogs.cloneComponent, componentRows),
      createSection('holes', t.dialogs.cloneComponent, selection.holes.map(createModelRow)),
      createSection('stitchLines', t.dialogs.cloneComponent, selection.stitchLines.map(createModelRow)),
      createSection(
        'pocketItems',
        t.dialogs.cloneComponent,
        selection.pocketItems.map(
          (item): CloneDialogRow => ({
            id: item.id,
            name: item.name,
            modelPaths: getCloneModelPaths(getRelatedComponents(item, selection), accessor),
            action: params.pocketItems[item.id]?.action ?? 'original',
            disabled: false,
            disabledActions: [],
          }),
        ),
      ),
      createSection(
        'pocketOpenings',
        t.dialogs.cloneComponent,
        selection.pocketOpenings.map(
          (opening): CloneDialogRow => ({
            id: opening.id,
            name: opening.name,
            modelPaths: getCloneModelPaths(getRelatedComponents(opening, selection), accessor),
            action: params.pocketOpenings[opening.id]?.action ?? 'original',
            disabled: false,
            disabledActions: [],
          }),
        ),
      ),
      createSection(
        'bindings',
        t.dialogs.cloneComponent,
        selection.bindings.map((row): CloneDialogRow => {
          const addToExisting: CloneActionSchema[] = row.canAddToExisting ? [] : ['original']
          const bindSeparately: CloneActionSchema[] = row.canBindSeparately ? [] : ['clone']
          return {
            id: row.binding.id,
            name: getBindingLabel(row.binding, t),
            modelPaths: getCloneModelPaths(row.fields.map(accessor.binding.model), accessor),
            action: params.bindings[row.binding.id]?.action ?? 'skip',
            disabled: false,
            disabledActions: [...addToExisting, ...bindSeparately],
          }
        }),
      ),
    ]
  }, [accessor, params, selection, t, componentRows, createModelRow])
  return sections
}

const createSection = (
  key: CloneSectionKey,
  translation: TranslationSchema['dialogs']['cloneComponent'],
  rows: CloneDialogRow[],
): CloneSection => {
  const sectionTranslation: CloneComponentDialogSectionTranslationSchema = translation.sections[key]
  const options = cloneActionsBySection[key].map(
    (value): CloneOption => ({
      value,
      label: translation.actions[value],
      translation: required(sectionTranslation.options[value], `Missing clone tooltip for ${key}.${value}`),
    }),
  )
  const mutableRows = rows.filter((row) => !row.disabled)
  const headerRows = mutableRows.length > 0 ? mutableRows : rows
  const selectedOption = options.find(
    (option) =>
      headerRows.length > 0 &&
      headerRows.every((row) => row.action === option.value && !row.disabledActions.includes(option.value)),
  )
  const headerOptions = options.map((option): CloneHeaderOption => {
    const targetIds = mutableRows.filter((row) => !row.disabledActions.includes(option.value)).map((row) => row.id)
    return {
      ...option,
      disabled: targetIds.length === 0,
      targetIds,
    }
  })
  return {
    key,
    title: sectionTranslation.title,
    options,
    rows,
    headerValue: selectedOption?.value ?? null,
    headerOptions,
  }
}

const getRelatedComponents = (
  model: PocketItemSchema | PocketOpeningSchema,
  selection: CloneComponentSelection,
): ComponentSchema[] =>
  selection.components
    .map((row) => row.component)
    .filter(
      (component) =>
        selection.clonedModelIds.has(component.id) &&
        narrowers.is.pocket(component) &&
        (narrowers.is.pocketItem(model) ? component.itemIds.includes(model.id) : component.openingId === model.id),
    )

const getCloneModelPaths = (
  models: readonly ModelObjectSchema[],
  accessor: AssemblyAccessorSchema,
): CloneModelPath[] => {
  const modelsById = new Map(models.map((model) => [model.id, model]))
  return Array.from(
    modelsById.values(),
    (model): CloneModelPath => ({
      id: model.id,
      path: getModelPath(model, accessor).map((part) => part.name),
    }),
  )
}
