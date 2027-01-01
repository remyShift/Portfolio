import { MathUtils } from 'three';
import type { Moment } from '../tour';
import { pictureComingOut } from './entrance';

/** Where a project is around the avatar, in the units of the avatar, from its hips. */
export interface Orbiting {
  x: number;
  y: number;
  z: number;
  /** To face the visitor, more or less. In radians. */
  turn: number;
  /** Forwards. */
  tip: number;
  roll: number;
  /** From 0, gone, to 1. */
  size: number;
}

// In radians, from the front of the avatar towards its left: where a project stands at its stop, and the next one behind.
const BESIDE = 1.22;
const FROM_ONE_TO_THE_NEXT = 1.12;
const RADIUS = { wide: 3.65, deep: 2.7 };
// Behind the avatar, so that its arms do not cut through what stands beside it.
const MIDDLE_OF_RING = -1.2;
// Half of the widest picture, and a little air.
const HALF_A_PICTURE = 1.5;
// How far a project goes from its place without gravity, and how much it turns over.
const ASTRAY = { y: 0.6, tip: 0.3, roll: 0.6 };
/** How far back a project goes without gravity: the arms and the legs of the avatar would cut through it. */
const OUT_OF_REACH = 1.5;
/** How far the visitor has gone from the start, in stops, when the first picture shows. */
const FIRST_SEEN = 0.1;

/** The projects go around on a ring that leans: high behind the avatar, and under its feet in front, never over it. */
export function orbitAt(project: number, moment: Moment, right: number): Orbiting {
  const { place, floating, adrift, entered } = moment;
  if (entered < 1 && place < FIRST_SEEN) return pictureComingOut(project, entered, right);

  const ahead = project + 1 - place;
  const angle = BESIDE + ahead * FROM_ONE_TO_THE_NEXT;
  const [side, front] = [Math.sin(angle), Math.cos(angle)];
  const reach = Math.min(RADIUS.wide, (right - HALF_A_PICTURE) / Math.sin(BESIDE));
  const height = front > 0 ? -4.9 * front * front : -1.5 * front;
  const astray = (pace: number) => adrift * Math.sin(floating * pace + project * 2 + 1);
  return {
    x: side * reach,
    y: 0.7 + height + 0.1 * Math.sin(floating * 0.7 + project * 2.1) + ASTRAY.y * astray(0.5),
    z: front * RADIUS.deep + MIDDLE_OF_RING - OUT_OF_REACH * adrift,
    turn: -0.24 * side,
    tip: ASTRAY.tip * astray(0.43),
    roll: 0.04 * Math.sin(floating * 0.45 + project * 3) + ASTRAY.roll * astray(0.31),
    size: MathUtils.smoothstep(place, FIRST_SEEN, 0.7) * comingAndGoing(ahead),
  };
}

/** Comes from behind the avatar, and goes before it reaches the words under its feet. `ahead` is how many stops away it is. */
function comingAndGoing(ahead: number): number {
  return MathUtils.smoothstep(ahead, -0.85, -0.35) * (1 - MathUtils.smoothstep(ahead, 2, 2.35));
}
