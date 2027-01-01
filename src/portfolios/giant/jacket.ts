import { partOf } from '@/scene/opening';

const ZIP_GOES_DOWN = { from: 0.08, to: 0.8 };

/** How far the zip is open at a place of the way down, from 0 to 1. */
export function openingAt(place: number): number {
  return softly(partOf(place, ZIP_GOES_DOWN));
}

const HALF = 0.5;

/** Leaves slowly and arrives slowly. */
function softly(way: number): number {
  return HALF - HALF * Math.cos(Math.PI * way);
}

const TAG_COMES = { from: -0.6, to: -0.12 };
const TAG_LEAVES = { from: 0.12, to: 0.6 };

/** Where a tag is on its way, down from the collar then down out of sight. */
export interface HangingTag {
  isShown: boolean;
  /** How much of the way it still has to come down, from 1 to 0. */
  above: number;
  /** How far down it has left, from 0 to 1. */
  below: number;
}

/** The tag of a project, by its place among them: the first one hangs at the stop after the collar. */
export function tagAt(number: number, place: number, { isLast } = { isLast: false }): HangingTag {
  const sinceItsStop = place - number - 1;
  const above = 1 - softly(partOf(sinceItsStop, TAG_COMES));
  // Why the last one stays: it would fall in front of the jeans, where the page goes next.
  const below = isLast ? 0 : softly(partOf(sinceItsStop, TAG_LEAVES));
  return { isShown: above < 1 && below < 1, above, below };
}
