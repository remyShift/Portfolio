import { leavingAt } from './leaving';
import { slowAtBothEnds } from './slowAtBothEnds';
import type { Swing } from './swing';

/** What the cat of Rémy does, sitting at the bottom of the home page. */
interface Volvic {
  /** How far his head leans, in radians, clockwise. */
  head: number;
  /** Where he looks, one long, from his eyes. */
  gaze: { x: number; y: number };
  /** How high his paw is: 0 on the ground, 1 as far as it goes. */
  paw: number;
  /** How far he is under the bottom of the screen: 1 when nothing of him shows. */
  sunk: number;
}

// From where the rope hangs, in ropes: on its right, under the tile.
const HIS_PLACE = { x: 0.55, y: 1.3 };
// His eyes do the rest.
const LEANING = 0.3;
// In radians: where the rope brings the tile over him, and how close to it he tries to catch it.
const WITHIN_REACH = { at: -0.6, around: 0.4 };

export function volvicBefore(swing: Swing): Volvic {
  const angle = swing.angle();
  const toTile = { x: -Math.sin(angle) - HIS_PLACE.x, y: Math.cos(angle) - HIS_PLACE.y };
  const distance = Math.hypot(toTile.x, toTile.y);
  return {
    head: LEANING * Math.atan2(toTile.x, -toTile.y),
    gaze: { x: toTile.x / distance, y: toTile.y / distance },
    paw: slowAtBothEnds(Math.max(1 - Math.abs(angle - WITHIN_REACH.at) / WITHIN_REACH.around, 0)),
    sunk: swing.sides().right === 'needs' ? leavingAt(angle) : 1,
  };
}
