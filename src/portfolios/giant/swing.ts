/** What hangs from the giant: the tab of the zip, the tags, the note on the laces. */
export interface Swinging {
  /** In radians, from straight down. */
  angle: number;
  speed: number;
}

export const AT_REST: Swinging = { angle: 0, speed: 0 };

const PULL = 70;
const FRICTION = 3.2;
/** How much a stop that goes by in a second pushes it. */
const PUSH = 9;
const FURTHEST = 0.6;
// Why: a step longer than this would throw it further at each image instead of bringing it back.
const LONGEST_STEP = 0.05;

/** Where it is `elapsed` seconds later, while the page goes by at this speed, in stops for each second. */
export function swingAfter({ angle, speed }: Swinging, elapsed: number, pageSpeed: number): Swinging {
  const step = Math.min(elapsed, LONGEST_STEP);
  const next = speed + (pageSpeed * PUSH - angle * PULL - speed * FRICTION) * step;
  return { angle: Math.min(Math.max(angle + next * step, -FURTHEST), FURTHEST), speed: next };
}
