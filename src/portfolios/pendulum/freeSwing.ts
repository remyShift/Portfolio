import { createObservable, type Observed } from '@/scene/observable';
import type { Moving } from '@/scene/spring';

/** The rope on the home page, where nothing but a hand disturbs it. */
export interface FreeSwing {
  angle: () => number;
  /** How many times the rope came back from the right, where what is on its right is hardly seen. */
  turns: Observed<number>;
  grab: () => void;
  dragTo: (angle: number) => void;
  letGo: () => void;
  /** Falls from there, out of any hand. For who prefers less motion, it hangs straight. */
  dropFrom: (angle: number) => void;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  /** Swings as wide as the words need on a screen of this size. */
  suit: (screen: Screen) => void;
  /** Whether nothing moves until the visitor does something. */
  isAtRest: () => boolean;
  advance: (elapsed: number) => void;
}

interface Screen {
  width: number;
  height: number;
}

/** How far a hand can take the rope, on either side. */
export const WIDEST = 1.3;
const START: Moving = { position: 0.72, speed: 0 };
const STRAIGHT: Moving = { position: 0, speed: 0 };

/** How the rope swings when nothing disturbs it. */
interface Pace {
  /** In radians, on either side. */
  reach: number;
  /** Over the length of the rope: the lower, the longer a phrase stays uncovered. */
  gravity: number;
}

// Why two: the words take most of a wide screen, and the rope has to rise higher to uncover them. On a phone held
// upright, it would take the tile out of the screen for nothing.
const WIDE: Pace = { reach: 1.25, gravity: 4.6 };
const UPRIGHT: Pace = { reach: 0.85, gravity: 6.2 };
// The server draws the rope before it knows any screen.
const UNKNOWN_SCREEN: Pace = { ...UPRIGHT, reach: START.position };
// How hard the rope is brought back to its own swing, whether a hand stopped it or threw it.
const PUSH = 0.35;
// In seconds. A browser draws nothing in a hidden tab, and the next image would throw the rope over the top.
const LONGEST_IMAGE = 0.05;

export function createFreeSwing(): FreeSwing {
  const turns = createObservable(0);
  let rope = START;
  let pace = UNKNOWN_SCREEN;
  /** Where the hand was at the last image, or null when there is none. */
  let handWasAt: number | null = null;
  let prefersLessMotion = false;

  return {
    angle: () => rope.position,
    turns,
    grab: () => void (handWasAt = rope.position),
    dragTo: (angle) => {
      if (handWasAt !== null) rope = { ...rope, position: within(angle, Math.max(WIDEST, Math.abs(rope.position))) };
    },
    letGo: () => {
      if (handWasAt !== null) rope = thrown(rope, pace);
      handWasAt = null;
    },
    dropFrom: (angle) => {
      handWasAt = null;
      rope = prefersLessMotion ? STRAIGHT : { position: angle, speed: 0 };
    },
    preferLessMotion: (prefersLess) => {
      prefersLessMotion = prefersLess;
      if (prefersLess && handWasAt === null) rope = STRAIGHT;
    },
    suit: (screen) => {
      pace = screen.width > screen.height ? WIDE : UPRIGHT;
      if (!prefersLessMotion && handWasAt === null) rope = launchedFrom(rope, pace);
    },
    isAtRest: () => prefersLessMotion && handWasAt === null,
    advance: (elapsed) => {
      if (elapsed <= 0 || (prefersLessMotion && handWasAt === null)) return;
      const before = rope;
      rope = handWasAt === null ? freeAfter(rope, pace, elapsed) : heldAfter(rope, handWasAt, elapsed);
      if (handWasAt !== null) handWasAt = rope.position;
      else if (comesBackFromTheRight(before, rope)) turns.set(turns.get() + 1);
    },
  };
}

/** The speed that the hand gives it, for when it lets go. */
function heldAfter({ position }: Moving, handWasAt: number, elapsed: number): Moving {
  return { position, speed: (position - handWasAt) / elapsed };
}

function freeAfter(rope: Moving, pace: Pace, sinceLastImage: number): Moving {
  const elapsed = Math.min(sinceLastImage, LONGEST_IMAGE);
  const direction = Math.sign(rope.speed) || 1;
  const push = direction * PUSH * (1 - strengthOf(rope, pace) / strengthOf({ position: pace.reach, speed: 0 }, pace));
  const speed = rope.speed + (push - pace.gravity * Math.sin(rope.position)) * elapsed;
  return { position: rope.position + speed * elapsed, speed };
}

/** As fast as the hand went, but not over the top. */
function thrown({ position, speed }: Moving, pace: Pace): Moving {
  return { position, speed: within(speed, fastestAt(position, { ...pace, reach: WIDEST })) };
}

/** Gives the rope, from where it is, the speed that takes it as far as it has to go. It never jumps. */
function launchedFrom({ position, speed }: Moving, pace: Pace): Moving {
  const direction = Math.sign(speed) || Math.sign(position) || 1;
  return { position, speed: direction * fastestAt(position, pace) };
}

function comesBackFromTheRight(before: Moving, after: Moving): boolean {
  return after.position < 0 && before.speed < 0 && after.speed >= 0;
}

const HALF = 0.5;

/** What the rope has in it, height and speed together: nothing changes it but a push. */
function strengthOf({ position, speed }: Moving, { gravity }: Pace): number {
  return HALF * speed * speed + gravity * (1 - Math.cos(position));
}

/** The speed there that takes the rope as far as it reaches and no further: none when it falls from wider than that. */
function fastestAt(angle: number, { reach, gravity }: Pace): number {
  const height = Math.max(Math.cos(angle) - Math.cos(reach), 0);
  return Math.sqrt((gravity * height) / HALF);
}

function within(value: number, limit: number): number {
  return Math.min(Math.max(value, -limit), limit);
}
