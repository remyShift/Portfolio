import { MathUtils } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { STOPS } from '../stops';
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

// In radians, from the front of the avatar towards its left: where a project stands when the visitor comes to its stop.
const BESIDE = 1.45;
const FULL_TURN = 2 * Math.PI;
const FROM_ONE_TO_THE_NEXT = FULL_TURN / PROJECTS_FROM_THE_LATEST.length;
/** Wider on the side without words. On the other one, closer to the avatar until the ring is over them. */
const RADIUS = { left: 3.65, overTheWords: 2.4, beforeTheWords: 1.55, deep: 2.9 };
const MIDDLE_OF_RING = -1;
/** How much higher than his chest the ring is behind him, beside the words, and in front of him. */
const HEIGHT = { chest: 0.25, behind: 1.5, overTheWords: 1.45, inFront: -2.9 };
/** Without gravity, all of the ring is behind the avatar. */
const OUT_OF_REACH = { middle: -3.2, deep: 1.4 };
// Half of the widest picture, and a little air.
const HALF_A_PICTURE = 1.5;
/** Of the one that is read, when it is on the other side of the avatar, and of all the others. */
const SMALL = 0.5;
const SMALLER_BY_THE_WORDS = 0.12;
// How far a project goes from its place without gravity, and how much it turns over.
const ASTRAY = { y: 0.6, tip: 0.3, roll: 0.6 };
/** How far the visitor has gone from the start, in stops, when the first picture shows. */
const FIRST_SEEN = 0.1;
const CAREER = STOPS.indexOf('career');

/** The projects never stop turning on a ring that leans: high behind the avatar, in front of its shins on its way back. */
export function orbitAt(project: number, moment: Moment, right: number): Orbiting {
  const { place, floating, turned, adrift, entered } = moment;
  if (entered < 1 && place < FIRST_SEEN) return pictureComingOut(project, entered, right);

  const ahead = project + 1 - place;
  const angle = BESIDE + ahead * FROM_ONE_TO_THE_NEXT - turned * FULL_TURN;
  const [side, front] = [Math.sin(angle), Math.cos(angle)];
  const astray = (pace: number) => adrift * Math.sin(floating * pace + project * 2 + 1);
  const deep = MathUtils.lerp(RADIUS.deep, OUT_OF_REACH.deep, adrift);
  return {
    x: side * (side > 0 ? Math.min(RADIUS.left, right - HALF_A_PICTURE) : reachBesideWords(front)),
    y: heightOfRing(side, front) + 0.1 * Math.sin(floating * 0.7 + project * 2.1) + ASTRAY.y * astray(0.5),
    z: front * deep + MathUtils.lerp(MIDDLE_OF_RING, OUT_OF_REACH.middle, adrift),
    turn: -0.24 * side,
    tip: ASTRAY.tip * astray(0.43),
    roll: 0.04 * Math.sin(floating * 0.45 + project * 3) + ASTRAY.roll * astray(0.31),
    size:
      shownAt(place) *
      (SMALL -
        SMALLER_BY_THE_WORDS * MathUtils.smoothstep(-side, 0.2, 0.9) +
        (1 - SMALL) * closeness(ahead) * MathUtils.smoothstep(side, 0, 0.9)),
  };
}

const reachBesideWords = (front: number) =>
  MathUtils.lerp(RADIUS.beforeTheWords, RADIUS.overTheWords, MathUtils.smoothstep(-front, -0.35, 0.35));

function heightOfRing(side: number, front: number): number {
  const { chest, behind, overTheWords, inFront } = HEIGHT;
  return chest + front * front * (front > 0 ? inFront : behind) + (side < 0 ? overTheWords * side ** 4 : 0);
}

/** From 0, another project is read, to 1. `ahead` is how many stops away it is. */
const closeness = (ahead: number) => 1 - MathUtils.smoothstep(Math.abs(ahead), 0, 0.8);

/** They are there from the first project to the last one. */
const shownAt = (place: number) =>
  MathUtils.smoothstep(place, FIRST_SEEN, 0.7) * (1 - MathUtils.smoothstep(place, CAREER - 0.8, CAREER - 0.2));
