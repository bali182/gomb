import { atom } from 'jotai'

import { Loadable } from '../loadable'
import type { LoadableSchema } from '../schemas/loadable'
import type { ActiveProjectSchema } from '../schemas/project'

export const activeProjectAtom = atom<LoadableSchema<ActiveProjectSchema>>(Loadable.uninitialized())
