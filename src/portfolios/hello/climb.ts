import { pointBetween } from './curve';
import type { Point } from './strokes';

/** Which tread of the stairs the ball stands on, and how it jumps to another. */
export interface Climb {
  goTo: (tread: number) => void;
  /** Without the jump. */
  land: () => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Where the ball touches the stairs, or would without its jump. */
  place: () => Point;
  isMoving: () => boolean;
}

// The part of the way left that is done in a second, or nearly: the ball leaves fast, and lands softly.
const HASTE = 7;
const LANDED = 0.01;
// Above the straight way between two treads. Less, and the ball would go through the corner.
const JUMP = 0.45;

export function createClimb(treads: readonly Point[]): Climb {
  let goal = 0;
  let at = 0;
  return {
    goTo: (tread) => {
      goal = tread;
    },
    land: () => {
      at = goal;
    },
    advance: (elapsed) => {
      const next = goal + (at - goal) * Math.exp(-HASTE * elapsed);
      at = Math.abs(goal - next) < LANDED ? goal : next;
    },
    place: () => {
      const under = Math.floor(at);
      const from = treads[under]!;
      if (under === at) return from;
      const { x, y } = pointBetween(from, treads[under + 1]!, at - under);
      return { x, y: y + Math.sin((at - under) * Math.PI) * JUMP };
    },
    isMoving: () => at !== goal,
  };
}
