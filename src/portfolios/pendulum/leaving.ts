import { WIDEST } from './freeSwing';

// In radians. Past what a hand can reach, the tile leaves by the side of the screen, clear of what is to be read.
const GONE = 1.5;

/** How far what hangs around on the home page is on its way out, from 0 to 1, once the page takes the rope. */
export function leavingAt(angle: number): number {
  const leaving = (Math.abs(angle) - WIDEST) / (GONE - WIDEST);
  return Math.min(Math.max(leaving, 0), 1);
}
