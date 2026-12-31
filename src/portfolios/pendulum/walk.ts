import { approach } from '@/scene/approach';
import { isQuestion } from './questions';
import { shortcutTo } from './shortcut';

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
  /** The stops that show something else, for as long as the rope is by a shortcut: what the visitor had in view. */
  standIns: ReadonlyMap<number, number>;
}

const NO_STAND_IN: ReadonlyMap<number, number> = new Map();

const HALF = 0.5;
/** Flat against the top of the screen, for one side to take all of it. In radians. */
export const EDGE = HALF * Math.PI;
// In stops per second. Faster than this, the sides of the screen only flash.
const FASTEST = 4.5;

export function walkFrom(travelled: number): Walk {
  return { travelled, standIns: NO_STAND_IN };
}

export function walkAfter({ travelled, standIns }: Walk, target: number, elapsed: number): Walk {
  const furthest = FASTEST * elapsed;
  const step = approach(travelled, target, elapsed) - travelled;
  const reached = travelled + Math.min(Math.max(step, -furthest), furthest);
  const isOnOne = [...standIns.keys()].some((stop) => Math.abs(reached - stop) < 1);
  return { travelled: reached, standIns: isOnOne ? standIns : NO_STAND_IN };
}

/** Leaves for a stop by the shortest way. The rope does not move yet, and both of its sides stay as they are. */
export function leaveFor(walk: Walk, stop: number): Walk {
  const near = Math.round(walk.travelled);
  const shortcut = shortcutTo(stop, shownAt(near, walk));
  if (!shortcut) return walk;

  const { from, direction } = shortcut;
  const rest = walk.travelled - near;
  const other = near + (rest < 0 ? -1 : 1);
  return {
    // Before the stop on the way: the rope hangs at the same angle as much after it.
    travelled: from - direction * Math.abs(rest),
    standIns: new Map([
      [from, shownAt(near, walk)],
      [from - direction, shownAt(other, walk)],
    ]),
  };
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

function shownAt(stop: number, { standIns }: Walk): number {
  return standIns.get(stop) ?? stop;
}
