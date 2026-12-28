import type { FaceNameSchema } from '../schemas/common'

export const getOppositeFace = (face: FaceNameSchema): FaceNameSchema => {
  switch (face) {
    case 'front':
      return 'back'
    case 'back':
      return 'front'
  }
}
