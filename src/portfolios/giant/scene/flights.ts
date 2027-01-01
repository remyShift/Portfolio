import { MathUtils } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import type { Moment } from '../tour';
import { FLOOR } from './body';
import { frameAt, isUpright, type Screen } from './framing';
import { policeOnAPhone, volvicOnAPhone } from './flightsOnAPhone';
import { NAME } from './outfit';

/** Where something flies, and how large it is. */
export interface Flight {
  x: number;
  y: number;
  z: number;
  size: number;
}

type When = Pick<Moment, 'place' | 'time' | 'arrived'>;

const LAST_PROJECT = PROJECTS_FROM_THE_LATEST.length;

/** What is left of the way in: fast from out of the screen, then slower and slower. */
const wayLeft = (arrived: number) => (1 - arrived) ** 3;

/** In front of everything that hangs from him. */
const BEFORE_HIM = 1.6;
const HIS_PART_OF_THE_SCREEN = 0.36;
/** Of the canopy, whose height with the cat is 1. */
const HALF_AS_WIDE = 0.34;
/** How high the letters of the city are, once as large as the model makes them. */
const LETTERS = 0.463;
/** Half of a tag, then of two patches, as they are seen from where he is, with some air around. */
const TAG = 0.64;
const ROW = 1.12;
/** Once he has landed before the shoes of a phone, just under the last words. */
const UNDER_THE_NOTE = 0.75;

/** Volvic comes down with the page: on one side at a stop, on the other at the next, as a parachute that swings. */
export function parachuteAt(when: When, screen: Screen): Flight & { tilt: number; face: number } {
  const { place, time, arrived } = when;
  const onAPhone = isUpright(screen.aspect);
  const air = (onAPhone ? volvicOnAPhone : volvicBesideHim)(when, screen);
  const lastRow = LAST_PROJECT + screen.rows;
  const landed = MathUtils.smoothstep(place, lastRow + 0.25, lastRow + 1);
  const letters = NAME[onAPhone ? 'upright' : 'wide'];
  const towards = (inTheAir: number, ground: number) => MathUtils.lerp(inTheAir, ground, landed);
  const way = Math.PI * place;
  return {
    x: towards(air.x, letters.x),
    y: wayLeft(arrived) * (frameAt(place, screen).tall + air.size) + towards(air.y, FLOOR + LETTERS * letters.size),
    z: towards(air.z, letters.z),
    size: towards(air.size, air.size * (onAPhone ? UNDER_THE_NOTE : 1)),
    tilt: (Math.sin(way) * 0.35 + Math.sin(time * 1.3) * 0.06) * (1 - landed * 0.7),
    // Turned a little towards what there is to read.
    face: towards(-Math.cos(way) * 0.45, 0) + Math.sin(time * 0.5) * 0.15,
  };
}

/** On a wide screen, there is room on both sides of what there is to read. */
function volvicBesideHim({ place, time }: When, screen: Screen): Flight {
  const { height, tall } = frameAt(place, screen);
  const size = tall * HIS_PART_OF_THE_SCREEN;
  const toRead = MathUtils.lerp(
    TAG * MathUtils.smoothstep(place, 0, 0.6),
    ROW,
    MathUtils.smoothstep(place, LAST_PROJECT, LAST_PROJECT + 1),
  );
  const aside = Math.max(((tall * screen.aspect) / 2) * 0.65, toRead + size * HALF_AS_WIDE);
  const y = height - size * 0.6 + Math.sin(time * 0.9) * size * 0.04;
  return { x: Math.cos(Math.PI * place) * aside, y, z: BEFORE_HIM, size };
}

const HIS_SHOULDERS = 2.3;
const ROUND = 2.7;
/** In radians: a turn takes eighteen seconds. */
const A_SECOND = 0.35;
/** On his left, a little in front of him. */
const FIRST_SEEN = -0.95;

/** The police, its nose towards him. */
export function helicopterAt(when: When, screen: Screen): Flight & { turn: number } {
  const flight = (isUpright(screen.aspect) ? policeOnAPhone : policeAroundHim)(when, screen);
  const edge = (frameAt(when.place, screen).tall * screen.aspect) / 2;
  return { ...flight, x: flight.x - wayLeft(when.arrived) * (edge + flight.size) * 2 };
}

/** Lower than his collar, it only comes back from behind. */
function policeAroundHim({ place, time }: When, screen: Screen) {
  const { height, tall } = frameAt(place, screen);
  const edge = (tall * screen.aspect) / 2;
  const size = Math.min(tall * 0.3, edge * 0.85);
  const angle = FIRST_SEEN + time * A_SECOND;
  const x = Math.sin(angle) * Math.max(HIS_SHOULDERS + size / 2, edge * 0.8);
  const z = Math.cos(angle) * ROUND;
  // Why over the screen in front of him: it would fly over what there is to read.
  const over = Math.max(0, Math.cos(angle)) * MathUtils.smoothstep(place, 0, 0.6) * tall;
  const y = height + tall * 0.24 + over + Math.sin(time * 1.7) * size * 0.03;
  return { x, y, z, size, turn: Math.atan2(-x, -z) };
}
