import { d } from '../../../testData'
import { FilledPath } from './geometry/FilledPath'
import { LineSegment } from './geometry/LineSegment'

const line = (startX: number, startY: number, endX: number, endY: number): LineSegment => {
  return new LineSegment(d.point(startX, startY), d.point(endX, endY))
}

const ccwRectLines = (x: number, y: number, width: number, height: number): LineSegment[] => {
  return [
    line(x, y, x + width, y),
    line(x + width, y, x + width, y + height),
    line(x + width, y + height, x, y + height),
    line(x, y + height, x, y),
  ]
}

const cwRectLines = (x: number, y: number, width: number, height: number): LineSegment[] => {
  return [
    line(x, y, x, y + height),
    line(x, y + height, x + width, y + height),
    line(x + width, y + height, x + width, y),
    line(x + width, y, x, y),
  ]
}

const ccwRect = (x: number, y: number, width: number, height: number): FilledPath => {
  return new FilledPath(ccwRectLines(x, y, width, height), [])
}

const cwRect = (x: number, y: number, width: number, height: number): FilledPath => {
  return new FilledPath(cwRectLines(x, y, width, height), [])
}

const area = (path: FilledPath): number => {
  return [path.outline, ...path.holes]
    .flat()
    .reduce((area, segment) => area + segment.getAreaContribution().toNumber(), 0)
}

/** etd = engine test data */
export const etd = {
  area,
  line,
  ccwRectLines,
  cwRectLines,
  ccwRect,
  cwRect,
}
