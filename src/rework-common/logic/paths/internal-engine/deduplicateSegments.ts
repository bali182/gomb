import type { PathSegment } from './geometry/PathSegment'

export const deduplicateSegments = (segments: readonly PathSegment[]): PathSegment[] => {
  const uniqueSegments: PathSegment[] = []

  for (const segment of segments) {
    const duplicate = uniqueSegments.some((existing) => {
      return existing.isSameGeometry(segment)
    })

    if (!duplicate) {
      uniqueSegments.push(segment)
    }
  }

  return uniqueSegments
}
