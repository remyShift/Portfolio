import { cutAt, type Point } from './cut';
import { WIDEST } from './freeSwing';
import type { Swing } from './swing';
import type { Sides } from './walk';

/** A side of the rope: a stop of the page, or the needs of the home page. */
export type Side = Sides[keyof Sides];

/** What the two sides cover now. The others are hidden. */
export function outlinesOf(swing: Swing): Map<Side, string> {
  const { left, right } = swing.sides();
  const cut = cutAt(swing.angle());
  return new Map<Side, string>([
    [left, writeOutline(cut.left)],
    [right, writeOutline(cut.right)],
  ]);
}

/** Moves the sides of the page to where the rope hangs now. */
export function drawSwing(stage: HTMLElement, swing: Swing) {
  const outlines = new Map([...outlinesOf(swing)].map(([side, outline]) => [String(side), outline]));
  for (const element of stage.querySelectorAll<HTMLElement>('[data-side]')) {
    const outline = outlines.get(element.dataset.side ?? '');
    if (outline) element.style.setProperty('--outline', outline);
    else element.style.removeProperty('--outline');
  }
  const rope = stage.querySelector<HTMLElement>('[data-rope]');
  for (const [property, value] of Object.entries(hangNow(swing))) rope?.style.setProperty(property, value);
}

// Flat, half of the rope would stay along the top of the screen, and its shadow over the answer.
const ALMOST_FLAT = 20;
// In radians. Past what a hand can reach, the tile leaves by the side of the screen, clear of what is to be read.
const GONE = 1.5;

/** The style of the rope. It fades as it gets flat. */
export function hangNow(swing: Swing) {
  const angle = swing.angle();
  const leaving = (Math.abs(angle) - WIDEST) / (GONE - WIDEST);
  return {
    rotate: `${angle}rad`,
    opacity: String(1 - Math.abs(Math.sin(angle)) ** ALMOST_FLAT),
    // Further down, the page leads the rope: a finger that starts on the tile has to scroll it.
    '--catchable': swing.sides().right === 'needs' ? 'auto' : 'none',
    '--leaving': String(Math.min(Math.max(leaving, 0), 1)),
  };
}

/** Without any size of the screen, so that the server can write it and a phone can turn on its side. */
function writeOutline(points: Point[]): string {
  return `polygon(${points.map(({ x, y }) => `calc(50% + ${inLongestSides(x)}) ${inLongestSides(y)}`).join(', ')})`;
}

const HUNDREDTHS = 100;
const PRECISION = 100 * HUNDREDTHS;

function inLongestSides(length: number): string {
  return `${Math.round(length * PRECISION) / HUNDREDTHS}vmax`;
}
