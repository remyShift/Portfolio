import type { Bead, Line } from './line';
import type { Point } from './strokes';

/** The line is full of air: it gives way under a finger, and comes back once the finger is gone. */
export interface Give {
  /** Where the finger or the mouse is, in the units of the scene, or null once it is gone. */
  touch: (finger: Point | null) => void;
  /** Lets some seconds go by. */
  advance: (line: Line, elapsed: number) => void;
  /** The line, pushed aside where it has to be. */
  bend: (line: Line) => Line;
  isMoving: () => boolean;
}

interface Push extends Point {
  speedX: number;
  speedY: number;
}

// Of the spring that brings each bead back. It goes a little too far, as a balloon does.
const STIFFNESS = 190;
const DAMPING = 13;
// How far a bead right under the finger goes.
const STRENGTH = 0.32;
// The larger, the further the finger is felt.
const REACH = 0.3;
// Why: right under the finger, no way out is better than another, and the line would jump from side to side.
const UNDER_THE_FINGER = 0.05;

export function createGive(): Give {
  let finger: Point | null = null;
  // None while the line is in its place.
  let pushes: Push[] = [];
  let isMoving = false;
  return {
    touch: (point) => {
      finger = point;
      isMoving = true;
    },
    advance: (line, elapsed) => {
      const pushed = line.map((bead, index) => pushAfter(pushes[index] ?? STILL, wayOut(bead, finger), elapsed));
      isMoving = pushed.some(({ x, y }, index) => {
        const before = pushes[index] ?? STILL;
        return Math.hypot(x - before.x, y - before.y) > TOO_LITTLE_TO_SEE * elapsed;
      });
      pushes = finger || isMoving ? pushed : [];
    },
    bend: (line) =>
      line.map((bead, index) => {
        const { x, y } = pushes[index] ?? STILL;
        return { ...bead, x: bead.x + x, y: bead.y + y };
      }),
    isMoving: () => isMoving,
  };
}

// For a second.
const TOO_LITTLE_TO_SEE = 0.0005;

const STILL: Push = { x: 0, y: 0, speedX: 0, speedY: 0 };

/** Where the finger wants the bead, from its place. */
function wayOut({ x, y }: Bead, finger: Point | null): Point {
  if (!finger) return STILL;
  const [awayX, awayY] = [x - finger.x, y - finger.y];
  const distance = Math.hypot(awayX, awayY);
  const push = (Math.exp(-(distance * distance) / REACH) * STRENGTH) / (distance + UNDER_THE_FINGER);
  return { x: awayX * push, y: awayY * push };
}

function pushAfter({ x, y, speedX, speedY }: Push, goal: Point, elapsed: number): Push {
  const nextX = speedX + ((goal.x - x) * STIFFNESS - speedX * DAMPING) * elapsed;
  const nextY = speedY + ((goal.y - y) * STIFFNESS - speedY * DAMPING) * elapsed;
  return { x: x + nextX * elapsed, y: y + nextY * elapsed, speedX: nextX, speedY: nextY };
}
