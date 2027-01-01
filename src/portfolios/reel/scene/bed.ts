import { Group } from 'three';
import type { Roll } from '../winding';

// From the top of the roll towards the visitor, who sees it from a little below.
const LEAN = 0.45;

/** Where Volvic sleeps: on the film of the upper reel, which lifts him as it fills and turns under him. */
export function createBed() {
  const root = new Group();
  root.rotation.x = LEAN;
  return {
    root,
    follow: ({ y, z, radius }: Roll) => {
      root.position.set(0, y + radius * Math.cos(LEAN), z + radius * Math.sin(LEAN));
    },
  };
}
