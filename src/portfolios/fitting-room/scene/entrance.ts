import { MathUtils } from 'three';
import type { Orbiting } from './orbit';

/** The avatar comes once the pictures have begun to leave: they come out from behind it. */
const AVATAR = { from: 0.15, to: 1, turnsFrom: -2.8 };
// In radians: a fifth of a circle from one to the next, none straight up where the name of the site is.
const FAN = { first: 0.35, step: (2 * Math.PI) / 5 };
/** How far a picture goes past the edge of the screen, in the units of the avatar. */
const PAST_THE_EDGE = 2.5;
const BEHIND = -1.6;
/** When a picture has its size, when it starts to lose it, and when it has gone. */
const SHOWN = { by: 0.2, until: 0.4, gone: 0.75 };
const SIZE = 0.8;
const ROLL = 0.5;

/** What the entrance adds to the avatar: its size, and how far it still has to turn. `entered` goes from 0 to 1. */
export function avatarComingIn(entered: number) {
  const come = slowingDown(MathUtils.clamp((entered - AVATAR.from) / (AVATAR.to - AVATAR.from), 0, 1));
  return { size: come, turn: come === 1 ? 0 : AVATAR.turnsFrom * (1 - come) };
}

/** Where the picture of a project is as it flies out of the middle. */
export function pictureComingOut(project: number, entered: number, right: number): Orbiting {
  const angle = FAN.first + project * FAN.step;
  const distance = slowingDown(entered) * (right + PAST_THE_EDGE);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    z: BEHIND,
    turn: 0,
    tip: 0,
    roll: ROLL * (1 - entered) * (project % 2 ? 1 : -1),
    size:
      SIZE * MathUtils.smoothstep(entered, 0, SHOWN.by) * (1 - MathUtils.smoothstep(entered, SHOWN.until, SHOWN.gone)),
  };
}

const slowingDown = (way: number) => 1 - (1 - way) ** 3;
