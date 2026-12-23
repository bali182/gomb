import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { deleteHole } from './deleteHole'
import { deleteStitchLine } from './deleteStitchLine'
import { moveHole } from './moveHole'
import { createBaseOperationParams } from './testUtils'
import { updateComponent } from './updateComponent'
import { updateHole } from './updateHole'
import { updateStitchLine } from './updateStitchLine'

const fixture = () => {
  const first = d.panel({ id: 'first' })
  const second = d.panel({ id: 'second' })
  const hole = d.hole({ id: 'hole', componentId: first.id })
  const stitchLine = d.componentBoundsStitchLine({ id: 'line', targetType: 'hole', targetId: hole.id })
  const assembly = d.assembly({
    id: 'assembly',
    root: d.rootPanel({ id: 'root' }),
    frontFace: d.rootPanelFace({ id: 'root-front', children: [first.id, second.id] }),
    components: [first, second],
    holes: [hole],
    stitchLines: [stitchLine],
  })
  return { assembly, first, second, hole, stitchLine }
}

describe('assembly operation results', () => {
  it('reports the updated component', () => {
    const { assembly, first } = fixture()
    const component = { ...first, name: 'Updated panel' }
    const result = updateComponent(createBaseOperationParams(assembly), { component })
    expect(result.componentId).toBe(first.id)
    expect(result.assembly.components[first.id]).toBe(component)
  })

  it('reports the moved or updated hole and leaves rejected moves unchanged', () => {
    const { assembly, second, hole } = fixture()
    const base = createBaseOperationParams(assembly)
    const moved = moveHole(base, { id: hole.id, targetComponentId: second.id })
    expect(moved.holeId).toBe(hole.id)
    expect(moved.assembly.holes[0].componentId).toBe(second.id)

    const updated = updateHole(base, { hole: { ...hole, name: 'Updated hole' } })
    expect(updated.holeId).toBe(hole.id)
    expect(updated.assembly.holes[0].name).toBe('Updated hole')

    const rejected = moveHole(base, { id: hole.id, targetComponentId: hole.componentId })
    expect(rejected.assembly).toBe(assembly)
    expect(rejected.holeId).toBeUndefined()
  })

  it('reports the deleted hole only when it exists', () => {
    const { assembly, hole } = fixture()
    const base = createBaseOperationParams(assembly)
    const deleted = deleteHole(base, { id: hole.id })
    expect(deleted.holeId).toBe(hole.id)
    expect(deleted.assembly.holes).toEqual([])

    const missing = deleteHole(base, { id: 'missing' })
    expect(missing.assembly).toBe(assembly)
    expect(missing.holeId).toBeUndefined()
  })

  it('reports a stitch line update or deletion only for an existing line', () => {
    const { assembly, stitchLine } = fixture()
    const base = createBaseOperationParams(assembly)
    const updated = updateStitchLine(base, { stitchLine: { ...stitchLine, name: 'Updated line' } })
    expect(updated.stitchLineId).toBe(stitchLine.id)
    expect(updated.assembly.stitchLines[0].name).toBe('Updated line')

    const deleted = deleteStitchLine(base, { id: stitchLine.id })
    expect(deleted.stitchLineId).toBe(stitchLine.id)
    expect(deleted.assembly.stitchLines).toEqual([])

    const missing = updateStitchLine(base, { stitchLine: { ...stitchLine, id: 'missing' } })
    expect(missing.assembly).toBe(assembly)
    expect(missing.stitchLineId).toBeUndefined()
  })
})
