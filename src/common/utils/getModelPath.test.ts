import { expect, it } from 'vitest'
import { d } from '../testData'
import { accessors } from './accessors'
import { getModelPath } from './getModelPath'

it('resolves root-to-model paths, including hole-owned stitching and standalone openings', () => {
  const source = d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [d.panel({ id: 'panel' })],
    holes: [d.hole({ id: 'hole', componentId: 'panel' })],
    stitchLines: [
      d.componentBoundsStitchLine({
        id: 'stitch',
        targetId: 'hole',
        targetType: 'hole',
        entryComponentId: 'root-front',
      }),
    ],
    pocketOpenings: [{ id: 'opening', name: 'Opening', type: 'straight' }],
  })
  const accessor = accessors.assembly(source)
  expect(getModelPath(accessor.component.byId('panel'), accessor).map((model) => model.id)).toEqual([
    'root',
    'root-front',
    'panel',
  ])
  expect(getModelPath(accessor.stitchLine.byId('stitch'), accessor).map((model) => model.id)).toEqual([
    'root',
    'root-front',
    'panel',
    'hole',
    'stitch',
  ])
  expect(getModelPath(accessor.pocketOpening.byId('opening'), accessor).map((model) => model.id)).toEqual(['opening'])
})
