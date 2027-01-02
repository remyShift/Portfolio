import type { Cage } from './cage';
import { createLinks } from './links';
import { AXES, type Place } from './places';
import { createWalls, type Wall } from './walls';

/** What pushes a cloth, in the axes of the avatar: to its left, up, and to the visitor. */
export interface Push {
  /** What changed in its weight since it fell: nothing as long as the avatar stands, all of it once weightless. */
  weight: Place;
  /** How fast the air goes around it. */
  wind: Place;
  /** How fast the avatar turns in the air, in radians by second, around each axis. */
  spin: Place;
}

export const STILL: Push = { weight: [0, 0, 0], wind: [0, 0, 0], spin: [0, 0, 0] };

interface Worn {
  /** From 0, free, to 1, for a point that nothing moves. */
  hold: (point: number) => number;
  wall: (point: number) => Wall | undefined;
}

// Many short steps stretch a cloth less than a long one that is computed many times.
const STEPS_BY_SECOND = 360;
const STEP = 1 / STEPS_BY_SECOND;
/** How much of the speed of the air a cloth takes, by second. */
const AIR = 3.2;
/** What its weave and his body take from its speed, by second: a cloth comes back where it was and stops there. */
const FRICTION = 15;
/** What brings a free cloth back to where it fell, as gravity does for a pendulum, and a held one. */
const PENDULUM = 60;
const HELD = 4000;
/**
 * A garment that is already where its weight took it, and that only what changes moves. Each step says where the speed of
 * each point takes it, then brings the points back to the lengths of the cloth, out of the body.
 */
export function createCloth(cage: Cage, { hold, wall }: Worn) {
  const fallen = cage.points;
  const points = fallen.slice();
  const before = fallen.slice();
  const speed = new Float32Array(points.length);
  const held = Float32Array.from({ length: points.length / AXES }, (_, point) => hold(point));
  const pullTogether = createLinks(cage, { points, free: held.map((share) => 1 - share), step: STEP });
  const keepOut = createWalls({ points, fallen, wallOf: wall });
  const kept = Math.exp(-(AIR + FRICTION) * STEP);
  const back = fallen.map((_, index) => cameBack(held[Math.floor(index / AXES)] ?? 0));

  const step = ({ weight, wind, spin }: Push) => {
    before.set(points);
    for (let first = 0; first < points.length; first += AXES) {
      for (let axis = 0; axis < AXES; axis++) {
        const index = first + axis;
        const next = (axis + 1) % AXES;
        const last = (next + 1) % AXES;
        const turned = spin[next]! * before[first + last]! - spin[last]! * before[first + next]!;
        const air = wind[axis]! - turned;
        speed[index] = (speed[index]! + STEP * (weight[axis]! + AIR * air)) * kept;
        points[index]! += STEP * speed[index]!;
      }
    }
    pullTogether();
    for (let index = 0; index < points.length; index++)
      points[index]! += (fallen[index]! - points[index]!) * back[index]!;
    keepOut();
    for (let index = 0; index < points.length; index++) speed[index] = (points[index]! - before[index]!) / STEP;
  };

  return {
    points,
    follow: (push: Push, elapsed: number) => {
      for (let steps = Math.max(1, Math.round(elapsed / STEP)); steps > 0; steps--) step(push);
    },
  };
}

/** What a step brings back of the way to where a point fell. */
function cameBack(share: number) {
  const pull = (PENDULUM + HELD * share) * STEP * STEP;
  return share === 1 ? 1 : pull / (1 + pull);
}

export type Cloth = ReturnType<typeof createCloth>;
