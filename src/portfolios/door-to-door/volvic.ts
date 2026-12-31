import { FLOORS, type Floor } from './floors';
import { HALFWAY } from './route';

/** Where Volvic, the cat of Rémy, sleeps: on the small landing over a floor, at its front, out of the way up. */
export interface Bed {
  floor: Floor;
  x: number;
  z: number;
}

const [, UNDER_THE_LAST_DOOR = FLOORS[0]] = FLOORS.toReversed();

/** Why: these stairs lead to the last door, whoever goes there passes him. */
export const VOLVIC_BED: Bed = { floor: UNDER_THE_LAST_DOOR, x: 958, z: 335 };

/**
 * In floors, each way from his landing: from the top steps of the first flight to the first ones of the second. Why: on a
 * phone held upright, he comes into view as the character nears the top of the first flight, and must still be asleep.
 */
const HEARING = 0.15;

/** He raises his head while the character crosses his landing, and lays it down again once they have gone by. */
export function isVolvicAwake(position: number): boolean {
  const landing = FLOORS.indexOf(VOLVIC_BED.floor) + HALFWAY;
  return Math.abs(position - landing) <= HEARING;
}
