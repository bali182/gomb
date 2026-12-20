import { useCallback, useMemo } from 'react'
import { useTranslation } from '../../hooks/useTranslation'
import { cloneActionsBySection } from '../../operations/assembly/utils/cloneComponentActions'
import type { CloneComponentSelection } from '../../operations/assembly/utils/cloneComponentSelection'
import type { ComponentSchema } from '../../schemas/components'
import type { ModelObjectSchema } from '../../schemas/modelObject'
import type { CloneActionSchema, CloneComponentParamsSchema, CloneSectionKey } from '../../schemas/operations'
import type { AssemblySchema } from '../../schemas/subProject'
import type { CloneComponentDialogSectionTranslationSchema } from '../../schemas/translation'
import type { TranslationSchema } from '../../translations/translationSchema'
import { accessors } from '../../utils/accessors'
import { isDefined } from '../../utils/isDefined'
import { narrowers } from '../../utils/narrowers'
import { required } from '../../utils/required'
import { getBindingLabel, getBindingModelPath } from '../binding-editors/bindingFieldUtils'
import type { CloneDialogRow, CloneHeaderOption, CloneOption, CloneSection } from './types'

export const useCloneComponentSections = (
  assembly: AssemblySchema,
  params: CloneComponentParamsSchema,
  selection: CloneComponentSelection,
): CloneSection[] => {
  const { t } = useTranslation()

  const componentRows = useMemo<CloneDialogRow[]>(
    (): CloneDialogRow[] =>
      selection.components.map((row) => ({
        id: row.component.id,
        name: row.component.name,
        components: getBindingModelPath(row.component, assembly).filter(narrowers.is.component),
        action: row.component.id === params.rootId ? 'clone' : (params.children[row.component.id]?.action ?? 'skip'),
        disabled: row.disabled,
        disabledActions: [],
      })),
    [selection.components, assembly, params.rootId, params.children],
  )

  const createModelRow = useCallback(
    (model: ModelObjectSchema): CloneDialogRow => ({
      id: model.id,
      name: model.name,
      components: getBindingModelPath(model, assembly).filter(narrowers.is.component),
      action: narrowers.is.hole(model)
        ? (params.holes[model.id]?.action ?? 'clone')
        : (params.stitchLines[model.id]?.action ?? 'clone'),
      disabled: false,
      disabledActions: [],
    }),
    [assembly, params.holes, params.stitchLines],
  )

  const sections = useMemo<CloneSection[]>((): CloneSection[] => {
    return [
      createSection('children', t.dialogs.cloneComponent, componentRows, true),
      createSection('holes', t.dialogs.cloneComponent, selection.holes.map(createModelRow), true),
      createSection('stitchLines', t.dialogs.cloneComponent, selection.stitchLines.map(createModelRow), true),
      createSection(
        'pocketItems',
        t.dialogs.cloneComponent,
        selection.pocketItems.map(
          (item): CloneDialogRow => ({
            id: item.id,
            name: item.name,
            components: getRelatedComponents(item, assembly, selection),
            action: params.pocketItems[item.id]?.action ?? 'original',
            disabled: false,
            disabledActions: [],
          }),
        ),
        false,
      ),
      createSection(
        'pocketOpenings',
        t.dialogs.cloneComponent,
        selection.pocketOpenings.map(
          (opening): CloneDialogRow => ({
            id: opening.id,
            name: opening.name,
            components: getRelatedComponents(opening, assembly, selection),
            action: params.pocketOpenings[opening.id]?.action ?? 'original',
            disabled: false,
            disabledActions: [],
          }),
        ),
        false,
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
            components: Array.from(
              new Map(
                row.fields
                  .flatMap((field) =>
                    getRelatedComponents(accessors.assembly(assembly).binding.model(field), assembly, selection),
                  )
                  .map((related) => [related.id, related]),
              ).values(),
            ),
            action: params.bindings[row.binding.id]?.action ?? 'skip',
            disabled: false,
            disabledActions: [...addToExisting, ...bindSeparately],
          }
        }),
        false,
      ),
    ]
  }, [assembly, params, selection, t, componentRows, createModelRow])
  return sections
}

const createSection = (
  key: CloneSectionKey,
  translation: TranslationSchema['dialogs']['cloneComponent'],
  rows: CloneDialogRow[],
  showPath: boolean,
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
    showPath,
    headerValue: selectedOption?.value ?? null,
    headerOptions,
  }
}

const getRelatedComponents = (
  model: ModelObjectSchema,
  assembly: AssemblySchema,
  selection: CloneComponentSelection,
): ComponentSchema[] => {
  if (narrowers.is.pocketOpening(model) || narrowers.is.pocketItem(model)) {
    return selection.components
      .map((row) => row.component)
      .filter(
        (component) =>
          selection.clonedModelIds.has(component.id) &&
          narrowers.is.pocket(component) &&
          (narrowers.is.pocketItem(model) ? component.itemIds.includes(model.id) : component.openingId === model.id),
      )
  }
  const components = getBindingModelPath(model, assembly).filter(narrowers.is.component)
  const owner = components[components.length - 1]
  return isDefined(owner) && selection.clonedModelIds.has(owner.id) ? [owner] : []
}
