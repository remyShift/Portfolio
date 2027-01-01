import { WIDEST } from './freeSwing';
import type { Swing } from './swing';
import type { Sides } from './walk';

/** A side of the rope: a stop of the page, or the needs of the home page. */
export type Side = Sides[keyof Sides];

/** The two sides that the rope cuts now, and at which angle. The others are hidden. */
export function cutsOf(swing: Swing): Map<Side, number> {
  const { left, right } = swing.sides();
  const angle = swing.angle();
  return new Map<Side, number>([
    [left, angle],
    [right, angle],
  ]);
}

/** Moves the sides of the page to where the rope hangs now. */
export function drawSwing(stage: HTMLElement, swing: Swing) {
  const cuts = new Map([...cutsOf(swing)].map(([side, angle]) => [String(side), angle]));
  for (const element of stage.querySelectorAll<HTMLElement>('[data-side]')) {
    const angle = cuts.get(element.dataset.side ?? '');
    const upright = element.querySelector<HTMLElement>('[data-upright]');
    element.dataset.isCut = String(angle !== undefined);
    element.style.transform = angle === undefined ? '' : turnedBy(angle);
    if (upright) upright.style.transform = angle === undefined ? '' : turnedBy(-angle);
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
    transform: turnedBy(angle),
    opacity: String(1 - Math.abs(Math.sin(angle)) ** ALMOST_FLAT),
    // Further down, the page leads the rope: a finger that starts on the tile has to scroll it.
    '--catchable': swing.sides().right === 'needs' ? 'auto' : 'none',
    '--leaving': String(Math.min(Math.max(leaving, 0), 1)),
  };
}

/** Clockwise, in radians. */
export function turnedBy(angle: number): string {
  return `rotate(${angle}rad)`;
}
