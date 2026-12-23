import { describe, expect, it } from 'vitest'
import { createBaseOperationParams } from '../operations/assembly/testUtils'
import { updateComponent } from '../operations/assembly/updateComponent'
import type { EqualBindingSchema } from '../schemas/bindings'
import type { PocketItemSchema } from '../schemas/pocketItem'
import { d } from '../testData'
import { accessors } from './accessors'
import { getAssemblyDiff } from './getAssemblyDiff'

const fixture = () =>
  d.assembly({
    frontFace: d.rootPanelFace({ id: 'root-front', children: ['panel'] }),
    id: 'sub',
    root: d.rootPanel({ id: 'root' }),
    components: [d.panel({ id: 'panel', width: 10 })],
    holes: [d.hole({ id: 'first', componentId: 'panel' }), d.hole({ id: 'second', componentId: 'panel' })],
    stitchLines: [d.componentBoundsStitchLine({ id: 'stitch', targetId: 'panel', targetType: 'component' })],
    bindings: { equal: { id: 'equal', type: 'equal-binding', fields: [] } },
  })

describe('getAssemblyDiff', () => {
  it('omits equivalent models even when their identities or array positions differ', () => {
    const before = fixture()
    const after = {
      ...before,
      components: { ...before.components, panel: { ...before.components.panel } },
      holes: [...before.holes].reverse(),
    }
    const diff = getAssemblyDiff(before, after)
    expect(diff).toEqual({
      root: undefined,
      defaultPocketOpening: undefined,
      components: {},
      holes: {},
      stitchLines: {},
      pocketItems: {},
      pocketOpenings: {},
      bindings: {},
    })
  })

  it('records changed models by id and retains the actual snapshots without mutation', () => {
    const before = fixture()
    const snapshot = structuredClone(before)
    const panel = { ...accessors.assembly(before).component.panel('panel'), width: 25 }
    const after = updateComponent(createBaseOperationParams(before), { component: panel }).assembly
    const diff = getAssemblyDiff(before, after)
    expect(Object.keys(diff.components)).toEqual(['panel'])
    expect(diff.components.panel.before).toBe(before.components.panel)
    expect(diff.components.panel.after).toBe(panel)
    expect(before).toEqual(snapshot)
  })

  it('distinguishes additions, deletions and changes in array-backed collections', () => {
    const before = fixture()
    const changed = { ...before.holes[1], width: 35 }
    const added = d.hole({ id: 'third', componentId: 'panel' })
    const after = { ...before, holes: [added, changed], stitchLines: [] }
    const diff = getAssemblyDiff(before, after)
    expect(diff.holes).toEqual({
      first: { before: before.holes[0], after: undefined },
      second: { before: before.holes[1], after: changed },
      third: { before: undefined, after: added },
    })
    expect(diff.stitchLines.stitch).toEqual({ before: before.stitchLines[0], after: undefined })
  })

  it('includes binding membership and subproject reference changes', () => {
    const before = fixture()
    const added: EqualBindingSchema = { id: 'other', type: 'equal-binding', fields: [] }
    const after = { ...before, root: 'panel', defaultPocketOpening: 'other-opening', bindings: { other: added } }
    const diff = getAssemblyDiff(before, after)
    expect(diff.root).toEqual({ before: 'root', after: 'panel' })
    expect(diff.defaultPocketOpening).toEqual({ before: before.defaultPocketOpening, after: 'other-opening' })
    expect(diff.bindings.equal).toEqual({ before: before.bindings.equal, after: undefined })
    expect(diff.bindings.other).toEqual({ before: undefined, after: added })
  })

  it('represents loading without a previous subproject as additions', () => {
    const input = fixture()
    const diff = getAssemblyDiff(undefined, input)
    expect(diff.components.panel).toEqual({ before: undefined, after: input.components.panel })
    expect(diff.bindings.equal).toEqual({ before: undefined, after: input.bindings.equal })
  })
})

it('detects pocket item additions, edits and removals using all source fields', () => {
  const item: PocketItemSchema = {
    type: 'pocket-item',
    id: 'item',
    name: 'Item',
    width: 30,
    height: 20,
    topLeftRadius: 1,
    topRightRadius: 2,
    bottomLeftRadius: 3,
    bottomRightRadius: 4,
  }
  const before = { ...fixture(), pocketItems: { item } }
  expect(getAssemblyDiff(before, { ...before, pocketItems: { item: { ...item } } }).pocketItems).toEqual({})
  const changes = [
    { ...item, name: 'Renamed' },
    { ...item, width: 31 },
    { ...item, height: 21 },
    { ...item, color: '#ffffff' },
    { ...item, topLeftRadius: 5 },
    { ...item, topRightRadius: 5 },
    { ...item, bottomLeftRadius: 5 },
    { ...item, bottomRightRadius: 5 },
  ]
  for (const changed of changes) {
    const diff = getAssemblyDiff(before, { ...before, pocketItems: { item: changed } })
    expect(diff.pocketItems.item).toEqual({ before: item, after: changed })
  }
  expect(getAssemblyDiff(before, { ...before, pocketItems: {} }).pocketItems.item).toEqual({
    before: item,
    after: undefined,
  })
  expect(getAssemblyDiff({ ...before, pocketItems: {} }, before).pocketItems.item).toEqual({
    before: undefined,
    after: item,
  })
})

it('detects pocket content order changes while accepting separate equal arrays', () => {
  const pocket = d.frontPocket({ id: 'pocket', itemIds: ['a', 'b'] })
  const before = { ...fixture(), components: { pocket } }
  const same = { ...pocket, itemIds: [...pocket.itemIds] }
  expect(getAssemblyDiff(before, { ...before, components: { pocket: same } }).components).toEqual({})
  const changed = { ...pocket, itemIds: ['b', 'a'] }
  expect(getAssemblyDiff(before, { ...before, components: { pocket: changed } }).components.pocket).toEqual({
    before: pocket,
    after: changed,
  })
})
