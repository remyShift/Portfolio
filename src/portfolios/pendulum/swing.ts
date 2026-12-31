import { createListeners } from '@/scene/listeners';
import { createFreeSwing, type FreeSwing } from './freeSwing';
import { crossingAt } from './pageScroll';
import { angleOf, EDGE, leaveFor, type Sides, sidesOf, type Walk, walkAfter, walkFrom } from './walk';
import { createWishes, type Wishes } from './wishes';

/** The rope that cuts the screen in two. Its angles are in radians, clockwise: above 0, it hangs to the left. */
export interface Swing extends Omit<FreeSwing, 'dropFrom'>, Wishes {
  sides: () => Sides;
  /** The page opens scrolled this far, in screens: the rope is already there. */
  startAt: (scrolled: number) => void;
  /** The page is scrolled this far, in screens. */
  followScroll: (scrolled: number) => void;
  /** Calls back each time something may move the rope, at rest until then. */
  onStir: (listener: () => void) => () => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
}

const HALF = 0.5;
// In screens scrolled: a finger that only rests on the page does not stop the swing.
const LEAVING_HOME = 0.05;
// In stops: the rope is so close to its edge that nobody sees the rest of the way.
const HOME = 0.02;
// In seconds: the page takes the rope out of its own swing.
const CATCHING = 0.4;

/** What moves the rope: nothing but a hand on the home page, then the page that catches it and swings it. */
type Held = { by: 'page-catching'; from: number; since: number } | { by: 'page'; walk: Walk };
type Hold = { by: 'nobody' } | Held;

export function createSwing(lastStop: number): Swing {
  return tellWhenStirred(createRope(lastStop));
}

function tellWhenStirred(rope: Omit<Swing, 'onStir'>): Swing {
  const stirs = createListeners<void>();
  return {
    ...rope,
    onStir: stirs.listen,
    grab: () => {
      rope.grab();
      stirs.tell();
    },
    followScroll: (scrolled) => {
      rope.followScroll(scrolled);
      stirs.tell();
    },
    preferLessMotion: (prefersLess) => {
      rope.preferLessMotion(prefersLess);
      stirs.tell();
    },
  };
}

function createRope(lastStop: number): Omit<Swing, 'onStir'> {
  const free = createFreeSwing();
  let hold: Hold = { by: 'nobody' };
  let scrolled = 0;
  let prefersLessMotion = false;

  const closest = () => Math.round(travelledAt(scrolled, lastStop));
  const target = () => (prefersLessMotion ? closest() : travelledAt(scrolled, lastStop));
  const [wishes, takeWish] = createWishes({ closest, lastStop });
  const { dropFrom, ...hand } = free;
  return {
    ...hand,
    ...wishes,
    angle: () => (hold.by === 'nobody' ? free.angle() : heldAngle(hold)),
    sides: () => (hold.by === 'page' ? sidesOf(hold.walk, lastStop) : { left: 0, right: 'needs' }),
    startAt: (opened) => {
      scrolled = opened;
      if (scrolled >= LEAVING_HOME) hold = { by: 'page', walk: walkFrom(target()) };
    },
    followScroll: (further) => {
      scrolled = further;
      if (hold.by !== 'nobody' || scrolled < LEAVING_HOME) return;
      hold = { by: 'page-catching', from: free.angle(), since: 0 };
    },
    isAtRest: () => (hold.by === 'nobody' ? free.isAtRest() : hold.by === 'page' && hold.walk.travelled === target()),
    preferLessMotion: (prefersLess) => {
      prefersLessMotion = prefersLess;
      free.preferLessMotion(prefersLess);
    },
    advance: (elapsed) => {
      if (hold.by === 'nobody') return free.advance(elapsed);
      const wish = hold.by === 'page' ? takeWish() : null;
      hold = prefersLessMotion
        ? { by: 'page', walk: walkFrom(target()) }
        : heldAfter(hold, { target: target(), wish }, elapsed);
      if (scrolled >= LEAVING_HOME || !isBackHome(hold)) return;
      dropFrom(heldAngle(hold));
      hold = { by: 'nobody' };
    },
  };
}

/** In stops from the home page. */
function travelledAt(scrolled: number, lastStop: number): number {
  const { from, swung } = crossingAt(scrolled, lastStop);
  return from + swung;
}

interface Lead {
  /** Where the page is, in stops. */
  target: number;
  /** The stop that the visitor has just asked for. */
  wish: number | null;
}

function heldAfter(hold: Held, { target, wish }: Lead, elapsed: number): Held {
  if (hold.by === 'page') {
    const walk = wish === null ? hold.walk : leaveFor(hold.walk, wish);
    return { by: 'page', walk: walkAfter(walk, target, elapsed) };
  }
  const since = hold.since + elapsed;
  return since < CATCHING ? { ...hold, since } : { by: 'page', walk: walkFrom(0) };
}

function isBackHome(hold: Held): boolean {
  return hold.by === 'page' && hold.walk.travelled < HOME;
}

function heldAngle(hold: Held): number {
  if (hold.by === 'page') return angleOf(hold.walk);
  return hold.from + (-EDGE - hold.from) * slowAtBothEnds(hold.since / CATCHING);
}

function slowAtBothEnds(part: number): number {
  return HALF * (1 - Math.cos(Math.PI * part));
}
