import { createElement, type SetStateAction } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EditorContext, EditorContextDefaultOperations, EditorContextDefaultValues } from '../contexts/EditorContext'
import { DefaultGlobalSettingsOperations, GlobalSettingsContext } from '../contexts/GlobalSettingsContext'
import type { ProjectSchema } from '../schemas/project'
import { d } from '../testData'
import { createDefaultGlobalSettings } from '../utils/createDefaultGlobalSettings'
import { required } from '../utils/required'
import { useAssemblyOperations, type UseAssemblyOperationsOutput } from './useAssemblyOperations'

const history = vi.hoisted(() => ({ recordChange: vi.fn(), recordThrottledChange: vi.fn() }))
vi.mock('./useSubProjectHistory', () => ({ useSubProjectHistory: () => history }))

const settings = createDefaultGlobalSettings({ language: 'en-GB', theme: 'light' })

const setup = (targetId: string) => {
  const active = d.assembly({ id: 'active', root: d.rootPanel({ id: 'active-root' }) })
  const first = d.assembly({ id: 'first', root: d.rootPanel({ id: 'first-root' }) })
  const second = d.assembly({
    id: 'second',
    root: d.rootPanel({ id: 'second-root' }),
    bindings: {
      width: {
        id: 'width',
        type: 'equal-binding',
        fields: [{ id: 'root-width', type: 'root-panel-binding-field', modelId: 'second-root', field: 'width' }],
      },
    },
  })
  let project = d.project({ id: 'project', subProjects: [first, active, second] })
  const setProject = vi.fn((update: SetStateAction<ProjectSchema>): void => {
    project = typeof update === 'function' ? update(project) : update
  })
  let operations: UseAssemblyOperationsOutput | undefined
  const Capture = (): null => {
    operations = useAssemblyOperations(targetId)
    return null
  }
  renderToString(
    createElement(
      GlobalSettingsContext.Provider,
      {
        value: { ...DefaultGlobalSettingsOperations, settings },
      },
      createElement(
        EditorContext.Provider,
        {
          value: {
            ...EditorContextDefaultValues,
            ...EditorContextDefaultOperations,
            project,
            subProject: active,
            setProject,
          },
        },
        createElement(Capture),
      ),
    ),
  )
  return {
    first,
    second,
    active,
    setProject,
    getProject: (): ProjectSchema => project,
    operations: required(operations),
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('explicit Assembly operation target', () => {
  it('updates an inactive Assembly and records its snapshot while another Assembly is selected', () => {
    const fixture = setup('second')
    fixture.operations.deleteModelBindingFields({ modelId: 'second-root' })
    const project = fixture.getProject()
    expect(project.subProjects[0]).toBe(fixture.first)
    expect(project.subProjects[1]).toBe(fixture.active)
    expect(project.subProjects[2]).toEqual({ ...fixture.second, bindings: {} })
    expect(history.recordChange).toHaveBeenCalledExactlyOnceWith(fixture.second)
    expect(fixture.second.bindings).toHaveProperty('width')
  })
  it('does not persist or record an operation that changes nothing', () => {
    const fixture = setup('second')
    fixture.operations.deleteModelBindingFields({ modelId: 'missing' })
    expect(fixture.setProject).not.toHaveBeenCalled()
    expect(history.recordChange).not.toHaveBeenCalled()
  })
})
