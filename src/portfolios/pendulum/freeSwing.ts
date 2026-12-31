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
  /** Whether nothing moves until the visitor does something. */
  isAtRest: () => boolean;
  advance: (elapsed: number) => void;
}

/** How far a hand can take the rope, on either side. */
export const WIDEST = 1.2;
const START: Moving = { position: 0.72, speed: 0 };
const STRAIGHT: Moving = { position: 0, speed: 0 };
// Gravity over the length of the rope, for a swing of about two seconds and a half.
const GRAVITY = 6.2;
// How hard the rope is brought back to its own swing, whether a hand stopped it or threw it.
const PUSH = 0.35;
// In seconds. A browser draws nothing in a hidden tab, and the next image would throw the rope over the top.
const LONGEST_IMAGE = 0.05;

export function createFreeSwing(): FreeSwing {
  const turns = createObservable(0);
  let rope = START;
  /** Where the hand was at the last image, or null when there is none. */
  let handWasAt: number | null = null;
  let prefersLessMotion = false;

  return {
    angle: () => rope.position,
    turns,
    grab: () => {
      handWasAt = rope.position;
    },
    dragTo: (angle) => {
      if (handWasAt !== null) rope = { ...rope, position: within(angle, Math.max(WIDEST, Math.abs(rope.position))) };
    },
    letGo: () => {
      if (handWasAt !== null) rope = { ...rope, speed: within(rope.speed, fastestAt(rope.position)) };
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
    isAtRest: () => prefersLessMotion && handWasAt === null,
    advance: (elapsed) => {
      if (elapsed <= 0) return;
      if (handWasAt !== null) {
        rope = { ...rope, speed: (rope.position - handWasAt) / elapsed };
        handWasAt = rope.position;
      } else if (!prefersLessMotion) {
        const before = rope;
        rope = freeAfter(rope, Math.min(elapsed, LONGEST_IMAGE));
        if (comesBackFromTheRight(before, rope)) turns.set(turns.get() + 1);
      }
    },
  };
}

function freeAfter(rope: Moving, elapsed: number): Moving {
  const direction = Math.sign(rope.speed) || 1;
  const push = direction * PUSH * (1 - strengthOf(rope) / strengthOf(START));
  const speed = rope.speed + (push - GRAVITY * Math.sin(rope.position)) * elapsed;
  return { position: rope.position + speed * elapsed, speed };
}

function comesBackFromTheRight(before: Moving, after: Moving): boolean {
  return after.position < 0 && before.speed < 0 && after.speed >= 0;
}

const HALF = 0.5;

/** What the rope has in it, height and speed together: nothing changes it but a push. */
function strengthOf({ position, speed }: Moving): number {
  return HALF * speed * speed + GRAVITY * (1 - Math.cos(position));
}

/** The speed there that takes the rope to its widest and no further: none when it falls from wider than that. */
function fastestAt(angle: number): number {
  const height = Math.max(Math.cos(angle) - Math.cos(WIDEST), 0);
  return Math.sqrt((GRAVITY * height) / HALF);
}

function within(value: number, limit: number): number {
  return Math.min(Math.max(value, -limit), limit);
}
