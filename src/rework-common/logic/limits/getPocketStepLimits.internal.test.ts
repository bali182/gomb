import BigNumber from 'bignumber.js'
import { describe, expect, it } from 'vitest'

import type { PocketOrientationSchema } from '../../schemas/common'
import type { PocketClusterLayoutSchema } from '../../schemas/layouts'
import { d } from '../../testData'
import { getPocketStepLimits } from './getPocketStepLimits.internal'

describe.each<PocketOrientationSchema>(['up', 'right', 'down', 'left'])('getPocketStepLimits: %s', (orientation) => {
  it.each([0, 1, 3, 8])('uses %i children without changing source data', (count) => {
    const layout: PocketClusterLayoutSchema = {
      type: 'pocket-cluster-layout',
      pocketStep: 0,
      pocketOrientation: orientation,
    }
    const children = Array.from({ length: count }, (_, index) =>
      index % 2 === 0 ? d.frontPocket({ id: String(index) }) : d.tPocket({ id: String(index) }),
    )
    const layoutSnapshot = structuredClone(layout)
    const childrenSnapshot = structuredClone(children)
    const vertical = orientation === 'up' || orientation === 'down'
    const ownerBounds = {
      x: new BigNumber(11),
      y: new BigNumber(17),
      width: new BigNumber(vertical ? 100 : 120),
      height: new BigNumber(vertical ? 120 : 100),
    }
    const limits = getPocketStepLimits(layout, children, ownerBounds)
    const bound = limits.pocketStep?.max
    expect(bound?.value.toNumber()).toBeCloseTo(count === 0 ? 0 : 120 / count, 10)
    expect(bound?.reason).toBe('cluster-size-and-pocket-count')
    expect(bound?.severity).toBe('warning')
    expect(limits.pocketStep?.min).toBeUndefined()
    expect(layout).toEqual(layoutSnapshot)
    expect(children).toEqual(childrenSnapshot)
  })
})
