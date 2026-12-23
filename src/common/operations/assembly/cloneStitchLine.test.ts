import { describe, expect, it } from 'vitest'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { NameGenerator } from '../../utils/factory/NameGenerator'
import { cloneStitchLine } from './cloneStitchLine'
import { createBaseOperationParams } from './testUtils'

const nameGenerator = new NameGenerator(EN)

describe('cloneStitchLine', () => {
  it.each(['component', 'hole'] as const)('retains %s targets and entryComponentId references', (targetType) => {
    const source = d.assembly({
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
      id: 'sub',
      bindings: {
        linked: {
          id: 'linked',
          type: 'equal-binding',
          fields: [
            { id: 'root-field', type: 'root-panel-binding-field', modelId: 'root', field: 'topLeftRadius' },
            {
              id: 'stitch-field',
              type: 'component-bounds-stitch-line-binding-field',
              modelId: 'stitch',
              field: 'topLeftRadius',
            },
          ],
        },
      },
      root: d.rootPanel({ id: 'root' }),
      components: [d.panel({ id: 'panel' })],
      holes: [d.hole({ id: 'hole', componentId: 'panel' })],
      stitchLines: [
        d.componentBoundsStitchLine({
          id: 'stitch',
          targetId: targetType === 'component' ? 'panel' : 'hole',
          targetType,
          entryComponentId: 'root-front',
          exitComponentId: 'root-back',
          name: 'Stitch',
        }),
      ],
    })
    const snapshot = structuredClone(source)
    const { assembly: result, stitchLineId } = cloneStitchLine(
      createBaseOperationParams(source, { name: nameGenerator }),
      { id: 'stitch' },
    )
    expect(result.stitchLines).toHaveLength(2)
    expect(result.stitchLines[0]).toBe(source.stitchLines[0])
    expect(stitchLineId).toBe(result.stitchLines[1].id)
    expect(result.stitchLines[1]).toEqual({
      ...source.stitchLines[0],
      id: expect.stringMatching(/^component-bounds-stitch-line-/),
      name: 'Stitch 1',
    })
    expect(result.bindings).toBe(source.bindings)
    expect(result.components).toBe(source.components)
    expect(result.holes).toBe(source.holes)
    expect(source).toEqual(snapshot)
  })
  it('retains the source for an unknown stitch line', () => {
    const source = d.assembly({ id: 'sub', root: d.rootPanel({ id: 'root' }) })
    expect(
      cloneStitchLine(createBaseOperationParams(source, { name: nameGenerator }), { id: 'missing' }).assembly,
    ).toBe(source)
  })
})
