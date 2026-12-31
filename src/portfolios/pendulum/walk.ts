import { approach } from '@/scene/approach';
import { isQuestion } from './questions';
import { type Shortcut, shortcutTo } from './shortcut';

/** The stops on each side of the rope: an answer, or the home page, on the left and a question on the right. */
export interface Sides {
  left: number;
  /** On the home page, the needs of a client: they are not a stop. */
  right: number | 'needs';
}

/** Where the rope is along the stops, once the page leads it. */
export interface Walk {
  /** In stops from the home page. */
  travelled: number;
  shortcut: Shortcut | null;
}

const HALF = 0.5;
/** Flat against the top of the screen, for one side to take all of it. In radians. */
export const EDGE = HALF * Math.PI;
// In stops per second. Faster than this, the sides of the screen only flash.
const FASTEST = 4.5;

export function walkFrom(travelled: number): Walk {
  return { travelled, shortcut: null };
}

export function walkAfter({ travelled, shortcut }: Walk, target: number, elapsed: number): Walk {
  const furthest = FASTEST * elapsed;
  const step = approach(travelled, target, elapsed) - travelled;
  const reached = travelled + Math.min(Math.max(step, -furthest), furthest);
  const isPast = shortcut === null || Math.abs(reached - shortcut.from) >= 1;
  return { travelled: reached, shortcut: isPast ? null : shortcut };
}

/** Leaves for a stop by the shortest way. The rope does not move yet. */
export function leaveFor(walk: Walk, stop: number): Walk {
  const near = Math.round(walk.travelled);
  const shortcut = shortcutTo(stop, shownAt(near, walk));
  return shortcut ? { travelled: walk.travelled - near + shortcut.from, shortcut } : walk;
}

/** From one edge to the other between two stops: to the left for a question, back to the right for its answer. */
export function angleOf({ travelled }: Walk): number {
  return -EDGE * Math.cos(Math.PI * travelled);
}

export function sidesOf(walk: Walk, lastStop: number): Sides {
  const from = Math.min(Math.floor(walk.travelled), lastStop - 1);
  const [here, next] = [shownAt(from, walk), shownAt(from + 1, walk)];
  return isQuestion(from) ? { left: next, right: here } : { left: here, right: next };
}

function shownAt(stop: number, { shortcut }: Walk): number {
  return shortcut?.from === stop ? shortcut.shows : stop;
}
