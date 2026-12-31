import type { Swing } from './swing';

/** A place on the screen, in pixels from where the rope hangs. */
interface Place {
  x: number;
  y: number;
}

/** The hand of the visitor on the tile. */
export interface Hand {
  catchAt: (place: Place) => void;
  moveTo: (place: Place) => void;
  letGo: () => void;
}

// In pixels. Near the top of the screen, the least move would turn the rope from one side to the other.
const HIGHEST = 40;

export function createHand(swing: Swing): Hand {
  /** How far the hand is from the rope, which it seldom catches by its middle. */
  let besideTheRope = 0;

  return {
    catchAt: (place) => {
      besideTheRope = swing.angle() - angleOf(place);
      swing.grab();
    },
    moveTo: (place) => swing.dragTo(angleOf(place) + besideTheRope),
    letGo: swing.letGo,
  };
}

function angleOf({ x, y }: Place): number {
  return Math.atan2(-x, Math.max(y, HIGHEST));
}
