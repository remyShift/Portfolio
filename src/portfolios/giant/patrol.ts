import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';

/** Where the police starts on a phone: a little to the left of his middle. Angles are in radians, and 0 is before him. */
export const FIRST_SEEN = -0.6;

const TURN = Math.PI + Math.PI;
/** In radians by second: a turn takes fourteen seconds. */
const TO_GO_AROUND = 0.45;
const TO_COME_BACK = 0.9;
/** Halfway between two stops: from there, a tag is what the screen shows. */
const HALFWAY = 0.5;

/** His chest would hide the police most of the time: under a tag, it stays before him. */
const isAtATag = (place: number) => place > HALFWAY && place < PROJECTS_FROM_THE_LATEST.length + HALFWAY;

/** Where the police is around him a little later. It goes on from where it is, so that it never jumps. */
export function roundAfter(round: number, elapsed: number, place: number): number {
  if (!isAtATag(place)) return round + elapsed * TO_GO_AROUND;
  // Why not always onwards: just past the middle, it would go all around only to come back.
  const before = Math.round(round / TURN) * TURN;
  const left = before - round;
  return Math.abs(left) <= elapsed * TO_COME_BACK ? before : round + Math.sign(left) * elapsed * TO_COME_BACK;
}
