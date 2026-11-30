import { describe, expect, it } from 'vitest'
import { getComputedAssembly } from '../../logic/getComputedAssembly'
import { d } from '../../testData'
import { accessors } from './index'

describe('ComputedHoleAccessor', () => {
  it('reads holes from the ID record and keeps detached methods usable', () => {
    const assembly = d.assembly({
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      holes: [d.hole({ id: 'hole', componentId: 'root-front' })],
    })
    const project = d.project({ id: 'project', subProjects: [assembly] })
    const computed = getComputedAssembly(assembly, project.stitchingSettings)
    const accessor = accessors.computedAssembly(computed)
    const byId = accessor.hole.byId
    expect(byId('hole')).toBe(computed.holes.hole)
    expect(accessor.optional.hole.byId('hole')).toBe(computed.holes.hole)
    expect(accessor.optional.hole.byId('missing')).toBeUndefined()
    expect(() => byId('missing')).toThrow('Missing hole')
  })
})
