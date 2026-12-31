import { approach } from '@/scene/approach';
import { createFreeSwing, type FreeSwing } from './freeSwing';
import { crossingAt } from './pageScroll';

/** The stops on each side of the rope: an answer, or the home page, on the left and a question on the right. */
interface Sides {
  left: number;
  right: number;
}

/** The rope that cuts the screen in two. Its angles are in radians, clockwise: above 0, it hangs to the left. */
export interface Swing extends Omit<FreeSwing, 'dropFrom'> {
  sides: () => Sides;
  /** The page is scrolled this far, in screens. */
  followScroll: (scrolled: number) => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
}

const HALF = 0.5;
// In screens scrolled: a finger that only rests on the page does not stop the swing.
const LEAVING_HOME = 0.05;
// Flat against the top of the screen, for one side to take all of it.
const EDGE = HALF * Math.PI;
// In stops per second. Faster than this, the sides of the screen only flash.
const FASTEST = 4.5;
// In stops: the rope is so close to its edge that nobody sees the rest of the way.
const HOME = 0.02;
// In seconds: the page takes the rope out of its own swing.
const CATCHING = 0.4;

/** What moves the rope: nothing but a hand on the home page, then the page that catches it and swings it. */
type Held = { by: 'page-catching'; from: number; since: number } | { by: 'page'; travelled: number };
type Hold = { by: 'nobody' } | Held;

export function createSwing(lastStop: number): Swing {
  const free = createFreeSwing();
  let hold: Hold = { by: 'nobody' };
  let scrolled = 0;
  let prefersLessMotion = false;

  const { dropFrom, ...hand } = free;
  return {
    ...hand,
    angle: () => (hold.by === 'nobody' ? free.angle() : heldAngle(hold)),
    sides: () => sidesAt(hold.by === 'page' ? hold.travelled : 0, lastStop),
    followScroll: (further) => {
      scrolled = further;
      if (hold.by !== 'nobody' || scrolled < LEAVING_HOME) return;
      hold = { by: 'page-catching', from: free.angle(), since: 0 };
    },
    preferLessMotion: (prefersLess) => {
      prefersLessMotion = prefersLess;
      free.preferLessMotion(prefersLess);
    },
    advance: (elapsed) => {
      if (hold.by === 'nobody') {
        free.advance(elapsed);
        return;
      }
      const { from, swung } = crossingAt(scrolled, lastStop);
      const target = from + swung;
      hold = prefersLessMotion ? { by: 'page', travelled: Math.round(target) } : heldAfter(hold, target, elapsed);
      if (scrolled >= LEAVING_HOME || !isBackHome(hold)) return;
      dropFrom(heldAngle(hold));
      hold = { by: 'nobody' };
    },
  };
}

function heldAfter(hold: Held, target: number, elapsed: number): Held {
  if (hold.by === 'page') return { ...hold, travelled: travelledAfter(hold.travelled, target, elapsed) };
  const since = hold.since + elapsed;
  return since < CATCHING ? { ...hold, since } : { by: 'page', travelled: 0 };
}

function travelledAfter(travelled: number, target: number, elapsed: number): number {
  const furthest = FASTEST * elapsed;
  const step = approach(travelled, target, elapsed) - travelled;
  return travelled + Math.min(Math.max(step, -furthest), furthest);
}

function isBackHome(hold: Held): boolean {
  return hold.by === 'page' && hold.travelled < HOME;
}

function heldAngle(hold: Held): number {
  if (hold.by === 'page') return angleAt(hold.travelled);
  return hold.from + (-EDGE - hold.from) * slowAtBothEnds(hold.since / CATCHING);
}

/** From one edge to the other between two stops: to the left for a question, back to the right for its answer. */
function angleAt(travelled: number): number {
  return -EDGE * Math.cos(Math.PI * travelled);
}

function sidesAt(travelled: number, lastStop: number): Sides {
  const from = Math.min(Math.floor(travelled), lastStop - 1);
  return isQuestion(from) ? { left: from + 1, right: from } : { left: from, right: from + 1 };
}

// After the home page, each question comes with its answer.
const QUESTION_AND_ANSWER = 2;

function isQuestion(stop: number): boolean {
  return stop % QUESTION_AND_ANSWER === 1;
}

function slowAtBothEnds(part: number): number {
  return HALF * (1 - Math.cos(Math.PI * part));
}
