/** A way to a far stop that shows none of those between: the rope leaves from close to it. */
export interface Shortcut {
  /** The stop that the rope leaves from. */
  from: number;
  /** To what comes next on the page, or back. */
  direction: 1 | -1;
}

// A question, then its answer: this near, the visitor sees no other question on the way.
const NEAR = 2;

/** None for a stop near enough. The rope hangs on the same side at both ends of the shortcut, so it does not jump. */
export function shortcutTo(stop: number, inView: number): Shortcut | null {
  const distance = Math.abs(stop - inView);
  if (distance <= NEAR) return null;
  const run = distance % NEAR === 0 ? NEAR : 1;
  return stop >= run ? { from: stop - run, direction: 1 } : { from: stop + run, direction: -1 };
}
