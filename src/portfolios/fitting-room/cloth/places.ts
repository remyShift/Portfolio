export type Place = readonly [left: number, up: number, front: number];

/** How many numbers there are for each point. */
export const AXES = 3;

export function placeIn(points: ArrayLike<number>, point: number): Place {
  const first = AXES * point;
  return [points[first] ?? 0, points[first + 1] ?? 0, points[first + AXES - 1] ?? 0];
}

export function distanceBetween(one: Place, other: Place) {
  const [left, up, front] = one;
  const [otherLeft, otherUp, otherFront] = other;
  return Math.hypot(left - otherLeft, up - otherUp, front - otherFront);
}
