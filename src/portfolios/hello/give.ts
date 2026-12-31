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
// In the units of a drawing: how far a bead right under the finger goes, and how far the finger is felt.
const STRENGTH = 0.5;
const REACH = 0.85;
// Why: right under the finger, no way out is better than another, and the line would jump from side to side.
const UNDER_THE_FINGER = 0.05;

export function createGive(): Give {
  let finger: Point | null = null;
  // None while the line is in its place.
  let pushes: Push[] = [];
  let isMoving = false;
  let seen: Line = [];
  return {
    touch: (point) => {
      finger = point;
      isMoving ||= pushes.some(isSeen) || isFelt(point, seen);
    },
    advance: (line, elapsed) => {
      seen = line;
      const scale = scaleOf(line);
      const pushed = line.map((bead, index) => pushAfter(pushes[index] ?? STILL, wayOut(bead, finger, scale), elapsed));
      isMoving = pushed.some(({ x, y }, index) => {
        const before = pushes[index] ?? STILL;
        return isSeen({ x: (x - before.x) / elapsed, y: (y - before.y) / elapsed });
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

const TOO_LITTLE_TO_SEE = 0.0005;

/** Of a way to go, or of what is done of it in a second. */
function isSeen({ x, y }: Point): boolean {
  return Math.hypot(x, y) > TOO_LITTLE_TO_SEE;
}

function isFelt(finger: Point | null, line: Line): boolean {
  const scale = scaleOf(line);
  return line.some((bead) => isSeen(wayOut(bead, finger, scale)));
}

/** How large the line is on the screen. */
function scaleOf(line: Line): number {
  return Math.max(...line.map(({ ink }) => ink));
}

const STILL: Push = { x: 0, y: 0, speedX: 0, speedY: 0 };

/** Where the finger wants the bead, from its place. */
function wayOut({ x, y }: Bead, finger: Point | null, scale: number): Point {
  if (!finger || scale === 0) return STILL;
  const [awayX, awayY] = [(x - finger.x) / scale, (y - finger.y) / scale];
  const distance = Math.hypot(awayX, awayY);
  const felt = distance / REACH;
  const push = (Math.exp(-(felt * felt)) * STRENGTH) / (distance + UNDER_THE_FINGER);
  return { x: awayX * push * scale, y: awayY * push * scale };
}

function pushAfter({ x, y, speedX, speedY }: Push, goal: Point, elapsed: number): Push {
  const nextX = speedX + ((goal.x - x) * STIFFNESS - speedX * DAMPING) * elapsed;
  const nextY = speedY + ((goal.y - y) * STIFFNESS - speedY * DAMPING) * elapsed;
  return { x: x + nextX * elapsed, y: y + nextY * elapsed, speedX: nextX, speedY: nextY };
}
