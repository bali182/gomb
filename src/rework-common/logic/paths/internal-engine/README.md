# Internal path engine

This folder computes unions, subtraction, and intersections of closed paths, and checks whether points are contained in them. It has its own geometry classes and does not use Flatten or any libraries.

## Outside API

The folder exports one object, `adapter`, which implements `BooleanPathsAdapterSchema`.

```ts
adapter.union(paths: readonly ClosedPathSchema[]): ClosedPathSchema[]

adapter.subtract(
  source: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  toRemove: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[]

adapter.intersect(
  first: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  second: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
): ClosedPathSchema[]

adapter.contains(
  path: ClosedPathSchema | CombinedPathsSchema<ClosedPathSchema>,
  point: PointSchema,
): boolean
```

- `union` combines every path in the array.
- `subtract` removes `toRemove` from `source`.
- `intersect` keeps the area shared by `first` and `second`.
- `contains` reports whether a point lies inside the filled area. Points on an outline or hole boundary count as inside.
- For a combined path, `contains` tests whether any of its paths contains the point.
- Inputs and outputs are the project's path schemas, not the engine's internal classes.
- For `subtract` and `intersect`, the adapter expands a `CombinedPathsSchema` operand into its list of paths before passing it to the engine.
- Results are returned as separate solid paths or cutout paths with holes.

## Engine classes

- `PathSegment` is the abstract base for a boundary segment. It holds `start` and `end` and provides the two test points used to decide which side of a segment is filled. Each concrete segment implements the geometry needed for that segment: point and tangent positions, progress, containment, splitting, reversing, bounds, area contribution, intersections, and comparison.
- `LineSegment` is a straight segment.
- `ArcSegment` is a circular arc. It stores only its center, start point, end point, and clockwise direction. Radius and angles are calculated from those values. Equal start and end points describe a full circle.
- `FilledPath` is one filled region. It contains an outline and zero or more holes. `contains(point)` answers the public point query, including boundary points. `containsInterior(point)` is the interior-only test used by the Boolean operations.
- `converters` is an object with `toFilledPath` and `fromFilledPath`. It translates between the stored path and segment schemas and the engine classes, and contains no calculation logic.

## How a result is calculated

1. The adapter converts each operand to `FilledPath` values using `converters.toFilledPath`.
2. `getBoundarySegments` collects all outline and hole segments from those paths.
3. `splitBoundarySegments` cuts every segment at every intersection with another segment and at every other segment's endpoint that lies on it. This includes shared endpoints and overlapping boundaries.
4. `deduplicateSegments` removes segments that describe the same geometry, regardless of their direction.
5. Each operation tests both sides of every remaining segment:
   - `getLeftAndRightPoints` gives one point slightly to each side of the segment midpoint.
   - `FilledPath.containsInterior` tests those points against the original input paths.
   - The operation combines those answers:
     - Union: filled when any input path contains the point.
     - Subtraction: filled when the source contains the point and the removed paths do not.
     - Intersection: filled when both operands contain the point.
   - If both sides have the same answer, the segment is not part of the result. Otherwise it is kept, reversed if necessary, so the filled side is on its left.
6. `joinBoundarySegments` connects the kept segments into closed boundaries. At an endpoint with more than one possible continuation, it takes the first one encountered when turning clockwise from the reverse of the incoming direction. This keeps the filled side on the left.
7. `createFilledPaths` calculates each closed boundary's signed area. Near-zero-area boundaries are dropped. Boundaries with positive area are outlines; negative-area boundaries are holes. Each hole is assigned to the smallest outline that contains it.
8. The adapter converts the resulting `FilledPath` values back to the stored path schemas with `converters.fromFilledPath`.
