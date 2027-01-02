import type { Cage } from './cage';
import { AXES } from './places';

/** How little a cloth resists to being folded, next to being stretched, which it refuses. */
const FOLDS = { near: 4e-3, far: 2e-2 };
const ENDS = 2;
/** From the first number of a point to its last one. */
const LAST = AXES - 1;

interface Woven {
  points: Float32Array;
  /** What each point takes of a correction: nothing when it is held. */
  free: Float32Array;
  /** How long a step is, in seconds. */
  step: number;
}

/** Brings the points of a cloth back to the lengths it has. It is done a few hundred times by second: no object is made here. */
export function createLinks({ links }: Cage, { points: woven, free, step }: Woven) {
  const points = woven;
  const ends = Uint16Array.from(links.flatMap(({ from, to }) => [from, to]));
  const lengths = Float32Array.from(links, ({ length }) => length);
  const gives = Float32Array.from(links, ({ isNear }) => (isNear ? FOLDS.near : FOLDS.far) / (step * step));
  const canStretch = Uint8Array.from(links, ({ isNear }) => Number(!isNear));

  return () => {
    for (let link = 0; link < lengths.length; link++) {
      const from = ends[ENDS * link]!;
      const to = ends[ENDS * link + 1]!;
      const one = AXES * from;
      const other = AXES * to;
      const left = points[one]! - points[other]!;
      const up = points[one + 1]! - points[other + 1]!;
      const front = points[one + LAST]! - points[other + LAST]!;
      // Why not `Math.hypot`: it takes five times as long.
      const length = Math.sqrt(left * left + up * up + front * front);
      const tooLong = length - lengths[link]!;
      if (tooLong > 0 && canStretch[link]) continue;
      const resists = free[from]! + free[to]! + (tooLong > 0 ? 0 : gives[link]!);
      if (resists === 0 || length === 0) continue;
      const pull = tooLong / (length * resists);
      const near = -free[from]! * pull;
      const far = free[to]! * pull;
      points[one]! += near * left;
      points[one + 1]! += near * up;
      points[one + LAST]! += near * front;
      points[other]! += far * left;
      points[other + 1]! += far * up;
      points[other + LAST]! += far * front;
    }
  };
}
