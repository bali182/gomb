import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defaultDrawAreaContext } from '../../contexts/drawAreaContextDefaults'
import { createBaseOperationParams } from '../../operations/assembly/testUtils'
import type { DrawAreaContextValue, DrawAreaPocketItemStyleParams } from '../../schemas/drawArea'
import type { PocketItemSchema } from '../../schemas/pocketItem'
import type { AssemblySchema } from '../../schemas/subProject'
import { d } from '../../testData'
import { EN } from '../../translations/en'
import { downloadBlob } from '../../utils/downloadBlob'
import { exportComponentPng } from './exportComponentPng'
import { renderSvgComponentToString } from './renderSvgComponentToString'

vi.mock('./renderSvgComponentToString', () => ({ renderSvgComponentToString: vi.fn(() => '<svg/>') }))
vi.mock('./renderSvgToPng', () => ({ renderSvgToPng: vi.fn(async () => new Uint8Array([1])) }))
vi.mock('../../utils/downloadBlob', () => ({ downloadBlob: vi.fn() }))

const exportPng = async (assembly: AssemblySchema, componentId: string): Promise<void> => {
  const { project, settings } = createBaseOperationParams(assembly)
  await exportComponentPng({
    project,
    settings,
    assembly,
    componentId,
    context: defaultDrawAreaContext,
    translation: EN,
  })
}

describe('Guide PNG bounds', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not render or download a standalone empty Guide', async () => {
    const source = d.assembly({
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['guide'] }),
      components: [d.guide({ id: 'guide' })],
    })
    await exportPng(source, 'guide')
    expect(renderSvgComponentToString).not.toHaveBeenCalled()
    expect(downloadBlob).not.toHaveBeenCalled()
  })

  it('does not enlarge a root PNG for an empty Guide extending beyond it', async () => {
    const source = d.assembly({
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: [] }),
    })
    await exportPng(source, 'root')
    const before = vi.mocked(renderSvgComponentToString).mock.calls[0][0].boundingRect
    const withGuide: AssemblySchema = {
      ...source,
      components: {
        ...source.components,
        'root-front': d.rootPanelFace({ id: 'root-front', children: ['guide'] }),
        guide: d.guide({ id: 'guide', rightStretch: 1000, bottomStretch: 1000 }),
      },
    }
    await exportPng(withGuide, 'root')
    expect(vi.mocked(renderSvgComponentToString).mock.calls[1][0].boundingRect).toEqual(before)
  })

  it('uses only physical child bounds when exporting a populated Guide', async () => {
    const source = d.assembly({
      id: 'sub',
      root: d.rootPanel({ id: 'root' }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['guide'] }),
      components: [
        d.guide({ id: 'guide', children: ['child'], autoWidth: false, autoHeight: false, width: 1000, height: 1000 }),
        d.panel({ id: 'child', autoWidth: false, autoHeight: false, width: 20, height: 30 }),
      ],
    })
    await exportPng(source, 'child')
    const childRect = vi.mocked(renderSvgComponentToString).mock.calls[0][0].boundingRect
    await exportPng(source, 'guide')
    expect(vi.mocked(renderSvgComponentToString).mock.calls[1][0].boundingRect).toEqual(childRect)
    expect(downloadBlob).toHaveBeenCalledTimes(2)
  })
})

describe('Pocket content PNG bounds', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it.each(['pocket', 'cluster'])('includes every item and its stroke when exporting %s', async (componentId) => {
    const tall: PocketItemSchema = {
      type: 'pocket-item',
      id: 'tall',
      name: 'Tall',
      width: 10,
      height: 500,
      topLeftRadius: 0,
      topRightRadius: 0,
      bottomLeftRadius: 0,
      bottomRightRadius: 0,
    }
    const wide: PocketItemSchema = { ...tall, id: 'wide', name: 'Wide', width: 800, height: 10 }
    const assembly = d.assembly({
      id: 'assembly',
      root: d.rootPanel({ id: 'root', width: 100, height: 100 }),
      frontFace: d.rootPanelFace({ id: 'root-front', children: ['cluster'] }),
      components: [
        d.pocketCluster({ id: 'cluster', children: ['pocket'] }),
        d.frontPocket({ id: 'pocket', itemIds: ['tall', 'wide'] }),
      ],
      pocketItems: [tall, wide],
    })
    const { project, settings } = createBaseOperationParams(assembly)
    const getStrokeThickness = vi.fn(({ pocketItem }: DrawAreaPocketItemStyleParams): number =>
      pocketItem.id === 'wide' ? 8 : 4,
    )
    const context: DrawAreaContextValue = {
      ...defaultDrawAreaContext,
      isShowingPocketItems: true,
      pocketItemStyles: { ...defaultDrawAreaContext.pocketItemStyles, getStrokeThickness },
    }
    await exportComponentPng({ project, settings, assembly, componentId, context, translation: EN })
    const rect = vi.mocked(renderSvgComponentToString).mock.calls[0][0].boundingRect
    expect(rect.width.gte(808)).toBe(true)
    expect(rect.height.gte(504)).toBe(true)
    expect(getStrokeThickness).toHaveBeenCalledWith({
      owner: expect.objectContaining({ id: 'pocket' }),
      pocketItem: tall,
    })
    expect(getStrokeThickness).toHaveBeenCalledWith({
      owner: expect.objectContaining({ id: 'pocket' }),
      pocketItem: wide,
    })
    await exportComponentPng({
      project,
      settings,
      assembly,
      componentId,
      context: { ...context, isShowingPocketItems: false },
      translation: EN,
    })
    const hidden = vi.mocked(renderSvgComponentToString).mock.calls[1][0].boundingRect
    expect(hidden.width.lt(rect.width)).toBe(true)
    expect(hidden.height.lt(rect.height)).toBe(true)
  })
})
