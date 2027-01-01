import { MathUtils } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import type { Moment } from '../tour';
import { between, frameAt, type Keys, type Screen, seenAt } from './framing';

const LAST_PROJECT = PROJECTS_FROM_THE_LATEST.length;
const JEANS = LAST_PROJECT + 1;

/** In front of everything that hangs from him, one behind the other: they cross. */
const VOLVIC_BEFORE_HIM = 1.6;
const POLICE_BEFORE_HIM = 2.2;

type When = Pick<Moment, 'place' | 'time' | 'arrived'>;

/** What is left of the way in: fast from out of the screen, then slower and slower. */
export const wayLeft = (arrived: number) => (1 - arrived) ** 3;

/**
 * Where they fly on a screen held upright, which he fills: nothing beside him is in view. A tag leaves the bottom of the
 * screen free, and the patches what is between both legs. In parts of the screen, from its middle.
 */
const VOLVIC = {
  feet: [
    [0, -0.09],
    [0.6, -0.43],
    [LAST_PROJECT, -0.43],
    [JEANS, -0.42],
  ] as Keys,
  aside: [
    [0, 0.31],
    [LAST_PROJECT, 0.31],
    [JEANS, 0.02],
  ] as Keys,
  tall: 0.2,
};
const POLICE = {
  height: [
    [0, 0.22],
    [0.6, -0.33],
    [LAST_PROJECT, -0.33],
    [JEANS, 0.27],
  ] as Keys,
  aside: 0.24,
  /** Of the width of the screen. */
  long: 0.46,
};

export function volvicOnAPhone({ place, time }: When, screen: Screen) {
  const { seen, height } = viewAt(place, { screen, depth: VOLVIC_BEFORE_HIM });
  const size = Math.min(seen, seen * screen.aspect * 2) * VOLVIC.tall;
  // Higher at the last row: the letters of the city stand before him there.
  const feet: Keys = [...VOLVIC.feet, [LAST_PROJECT + screen.rows - 1, -0.42], [LAST_PROJECT + screen.rows, -0.3]];
  return {
    x: Math.cos(Math.PI * place) * between(place, VOLVIC.aside) * seen * screen.aspect,
    y: height + between(place, feet) * seen + Math.sin(time * 0.9) * size * 0.04,
    z: VOLVIC_BEFORE_HIM,
    size,
  };
}

/** The police hovers on the other side, and is seen from its side: from behind, nobody would know what it is. */
export function policeOnAPhone({ place, time, arrived }: When, screen: Screen) {
  const { seen, height } = viewAt(place, { screen, depth: POLICE_BEFORE_HIM });
  const wide = seen * screen.aspect;
  const size = Math.min(wide, seen * 0.6) * POLICE.long;
  const side = -Math.cos(Math.PI * place);
  // Under Volvic when they cross, between two stops.
  const dip = Math.sin(Math.PI * place) ** 2 * 0.1;
  return {
    x: side * POLICE.aside * wide + Math.sin(time * 0.5) * wide * 0.03 - wayLeft(arrived) * (wide + size * 2),
    y: height + (between(place, POLICE.height) - dip) * seen + Math.sin(time * 1.7) * size * 0.03,
    z: POLICE_BEFORE_HIM,
    size,
    turn: Math.PI + MathUtils.clamp(side * 2, -1, 1) * NEARLY_FROM_ITS_SIDE,
  };
}

/** In radians, from its nose right towards him. */
const NEARLY_FROM_ITS_SIDE = 1.15;

/** How much of the screen is seen this far before him, and around which height. */
function viewAt(place: number, { screen, depth }: { screen: Screen; depth: number }) {
  const { height, tall } = frameAt(place, screen);
  return { height, seen: seenAt(tall, depth) };
}
