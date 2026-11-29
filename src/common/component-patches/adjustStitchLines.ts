import { normalizeStitchLineSidesAndCorners } from '../logic/stitching/stitchLineSidesAndCorners'
import type { AssemblySchema, ComputedAssemblySchema } from '../schemas/subProject'
import { narrowers } from '../utils/narrowers'

export const adjustStitchLines = (
  assembly: AssemblySchema,
  _computedProject: ComputedAssemblySchema,
): AssemblySchema => {
  let stitchLines = assembly.stitchLines

  assembly.stitchLines.forEach((stitchLine, index) => {
    if (!narrowers.is.componentBoundsStitchLine(stitchLine)) {
      return
    }

    const adjustedStitchLine = normalizeStitchLineSidesAndCorners(stitchLine)

    if (adjustedStitchLine === stitchLine) {
      return
    }

    if (stitchLines === assembly.stitchLines) {
      stitchLines = [...assembly.stitchLines]
    }

    stitchLines[index] = adjustedStitchLine
  })

  return stitchLines === assembly.stitchLines ? assembly : { ...assembly, stitchLines }
}
