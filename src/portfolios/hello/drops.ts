import type { Screen } from './settle';
import type { Point } from './strokes';

export interface Drop extends Point {
  radius: number;
}

// In the units of the scene, where the line of a word is about 0.3 thick.
const RADIUS = { from: 0.03, to: 0.125 };
// Most of them are small: a large one is an event.
const RARITY = 2.2;
// How fast they go up, when the waves go at 1: the large ones are closer.
const SPEED = { from: 0.85, to: 1.35 };
const FEWEST = 6;
const PER_UNIT_OF_WIDTH = 1.5;
// Above and below the screen together, for a drop to leave and come back out of sight.
const OUT_OF_SIGHT = 0.6;
const HALF = 0.5;
// The fractions of these three never fall twice at the same place, nor in a line: drops that seem thrown at random.
const ACROSS = 0.7548776662;
const DOWN = 0.5698402909;
const SIZES = 0.6180339887;

/** Of the matter of the line, here and there over the waves. `scrolled` counts the screens that the page has gone down. */
export function dropsOn(
  { width, height }: Screen,
  scrolled: number,
  { prefersLessMotion = false }: { prefersLessMotion?: boolean } = {},
): Drop[] {
  const round = height + OUT_OF_SIGHT;
  return Array.from({ length: Math.round(FEWEST + width * PER_UNIT_OF_WIDTH) }, (_, index) => {
    const size = fractionOf((index + 1) * SIZES) ** RARITY;
    const radius = between(RADIUS, size);
    const speed = prefersLessMotion ? 1 : between(SPEED, size);
    const climbed = fractionOf((index + 1) * DOWN + (scrolled * height * speed) / round);
    return {
      x: between({ from: radius - width * HALF, to: width * HALF - radius }, fractionOf((index + 1) * ACROSS)),
      y: (climbed - HALF) * round,
      radius,
    };
  });
}

function fractionOf(value: number): number {
  return value - Math.floor(value);
}

function between({ from, to }: { from: number; to: number }, part: number): number {
  return from + (to - from) * part;
}
