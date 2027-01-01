import { MathUtils } from 'three';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import type { Moment } from '../tour';
import { between, frameAt, type Keys, type Screen, seenAt } from './framing';

const LAST_PROJECT = PROJECTS_FROM_THE_LATEST.length;
const JEANS = LAST_PROJECT + 1;

/** In front of everything that hangs from him, one behind the other: they cross. */
const VOLVIC_BEFORE_HIM = 1.6;
const POLICE_BEFORE_HIM = 2.2;

type When = Pick<Moment, 'place' | 'time' | 'arrived' | 'flying'>;

/** What is left of the way in: slower and slower, and never so fast that the eye loses them. */
export const wayLeft = (arrived: number) => (1 - arrived) ** 2;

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
  /** Behind him: over his shoulders, then where his legs part, and over the note at his shoes. */
  heightBehind: [
    [0, 0.57],
    [0.6, -0.33],
    [LAST_PROJECT, -0.33],
    [JEANS, -0.36],
  ] as Keys,
  aside: 0.24,
  /** How much it turns around him rather than hovers. */
  turning: [
    [0, 1],
    [0.6, 0],
    [LAST_PROJECT, 0],
    [JEANS, 1],
  ] as Keys,
  /** Of the width of the screen. */
  long: 0.42,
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

/**
 * The police turns around him where the screen shows him from side to side, and hovers under a tag, where his chest
 * would hide it most of the time. It is seen from its side: from behind, nobody would know what it is.
 */
export function policeOnAPhone({ place, arrived, flying }: When, screen: Screen) {
  const { seen, height } = viewAt(place, { screen, depth: POLICE_BEFORE_HIM });
  const wide = seen * screen.aspect;
  const turning = between(place, POLICE.turning);
  const size = Math.min(wide, seen * 0.6) * POLICE.long;
  // Why a part of the angle: on the way to a tag, it comes back before him by his side, never through him.
  const angle = turning * angleAround(flying);
  const away = MathUtils.lerp(POLICE_BEFORE_HIM, ROUND_HIM, MathUtils.smoothstep(turning, 0, 0.3));
  const side = -Math.cos(Math.PI * place);
  const hovering = side * POLICE.aside * wide + Math.sin(flying * 0.5) * wide * 0.03;
  const behind: Keys = [
    ...POLICE.heightBehind,
    [LAST_PROJECT + screen.rows, -0.36],
    [LAST_PROJECT + screen.rows + 1, 0],
  ];
  const up = MathUtils.lerp(between(place, POLICE.height), between(place, behind), (1 - Math.cos(angle)) / 2);
  // Under Volvic when they cross, between two stops.
  const dip = Math.sin(Math.PI * place) ** 2 * 0.1;
  const fromItsSide = MathUtils.lerp(MathUtils.clamp(side * 2, -1, 1), -1, turning) * NEARLY_FROM_ITS_SIDE;
  return {
    x: hovering * (1 - turning) + Math.sin(angle) * away - wayLeft(arrived) * (wide + size * 2),
    y: height + (up - dip) * seen + Math.sin(flying * 1.7) * size * 0.03,
    z: Math.cos(angle) * away,
    size,
    turn: Math.PI + angle + fromItsSide,
  };
}

/** From its nose right towards him, in radians. */
const NEARLY_FROM_ITS_SIDE = 1.15;
/** Far enough for its rotor to go past his sleeves. */
const ROUND_HIM = 2.7;
/** In radians: a turn takes fourteen seconds. */
const A_SECOND = 0.45;
/** On his left, a little before the middle. */
const FIRST_SEEN = -0.6;
/** From 0, as fast all around, to 1, still before him. The sides of a phone do not show it, so it hurries there. */
const LINGERS_BEFORE_HIM = 0.88;

/** From before him, between half a turn each way. */
function angleAround(flying: number) {
  const even = MathUtils.euclideanModulo(FIRST_SEEN + flying * A_SECOND + Math.PI, 2 * Math.PI) - Math.PI;
  return even - LINGERS_BEFORE_HIM * Math.sin(even);
}

/** How much of the screen is seen this far before him, and around which height. */
function viewAt(place: number, { screen, depth }: { screen: Screen; depth: number }) {
  const { height, tall } = frameAt(place, screen);
  return { height, seen: seenAt(tall, depth) };
}
