import { AXES, type Place } from './places';

/** What is under a point of the cloth: which way is out of it, and how far the point is from it. */
export interface Wall {
  out: Place;
  away: number;
}

interface Dressed {
  points: Float32Array;
  /** Where the cloth fell. */
  fallen: Float32Array;
  wallOf: (point: number) => Wall | undefined;
}

/**
 * Keeps a cloth out of the body. Each point has one wall, where the body is the closest to it: the avatar holds one pose,
 * so what a point can touch never changes, and nobody has to look for it at each step.
 */
export function createWalls({ points: dressed, fallen, wallOf }: Dressed) {
  const points = dressed;
  const met = Array.from({ length: points.length / AXES }, (_, point) => ({ first: AXES * point, wall: wallOf(point) }))
    .filter((each): each is { first: number; wall: Wall } => each.wall !== undefined)
    .map(({ first, wall }) => ({ first, ...wall }));

  return () => {
    for (const { first, out, away } of met) {
      let left = away;
      for (let axis = 0; axis < AXES; axis++) left += out[axis]! * (points[first + axis]! - fallen[first + axis]!);
      if (left >= 0) continue;
      for (let axis = 0; axis < AXES; axis++) points[first + axis]! -= left * out[axis]!;
    }
  };
}
