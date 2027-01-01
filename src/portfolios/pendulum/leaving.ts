import { WIDEST } from './freeSwing';

// In radians. Past what a hand can reach, the tile leaves by the side of the screen, clear of what is to be read.
const GONE = 1.5;
// Flat, half of the rope would stay along the top of the screen, and its shadow over the answer.
const FADED = 1.42;

/** How far what hangs around on the home page is on its way out, from 0 to 1, once the page takes the rope. */
export function leavingAt(angle: number): number {
  return pastTheHand(angle, GONE);
}

/** How much the rope fades, from 0 to 1, before it gets flat. */
export function fadedAt(angle: number): number {
  return pastTheHand(angle, FADED);
}

function pastTheHand(angle: number, end: number): number {
  const part = (Math.abs(angle) - WIDEST) / (end - WIDEST);
  return Math.min(Math.max(part, 0), 1);
}
