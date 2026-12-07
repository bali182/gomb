import { atom } from 'jotai'
import type { SetStateAction } from 'react'

import type { ProjectReferenceSchema } from '../../common/schemas/project'
import { readProjectsFromStorage, saveProjectsToStorage } from './storage'

const projectsStorageAtom = atom<ProjectReferenceSchema[]>(readProjectsFromStorage())

/**
 * Stores entire parsed project objects as ProjectReferenceSchema[].
 * Only id, name and optional $version are validated on read.
 * Other fields are preserved without migration or pruning.
 * Each project must be validated before entering the editor.
 */
export const projectsAtom = atom(
  (get): ProjectReferenceSchema[] => get(projectsStorageAtom),
  (get, set, update: SetStateAction<ProjectReferenceSchema[]>): void => {
    const currentProjects = get(projectsStorageAtom)
    const updatedProjects = typeof update === 'function' ? update(currentProjects) : update

    saveProjectsToStorage(updatedProjects)
    set(projectsStorageAtom, updatedProjects)
  },
)
