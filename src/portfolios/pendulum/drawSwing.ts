import { leavingAt } from './leaving';
import type { Swing } from './swing';
import { volvicBefore } from './volvic';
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
  const volvic = volvicNow(swing);
  for (const part of stage.querySelectorAll<HTMLElement>('[data-volvic]')) {
    part.style.transform = volvic[part.dataset.volvic as VolvicPart];
  }
}

/** What moves of Volvic, each in its own layer: the whole cat, then what is on him. */
export type VolvicPart = 'whole' | 'head' | 'eyes' | 'paw';

// In parts of his size, for his pupils to stay in his eyes.
const LOOKING_ASIDE = 2.4;
// In radians: from the ground to above his head, by the side where the tile comes from.
const RAISED = 2.75;
// The paw gets longer up there, as the one of a cat that wants something. On its way it points at the visitor, so it looks
// short: it would cover the invitation to scroll on a phone.
const STRETCH = { raised: 0.55, onTheWay: -0.7 };

/** Where each part of Volvic is now. */
export function volvicNow(swing: Swing): Record<VolvicPart, string> {
  const { head, gaze, paw, sunk } = volvicBefore(swing);
  const length = 1 + paw * STRETCH.raised + Math.sin(Math.PI * paw) * STRETCH.onTheWay;
  return {
    whole: `translate(-50%, calc(${sunk} * (100% + 100lvh - 100svh)))`,
    head: turnedBy(head),
    eyes: `translate(${gaze.x * LOOKING_ASIDE}%, ${gaze.y * LOOKING_ASIDE}%)`,
    paw: `${turnedBy(paw * RAISED)} scaleY(${length})`,
  };
}

// Flat, half of the rope would stay along the top of the screen, and its shadow over the answer.
const ALMOST_FLAT = 70;

/** The style of the rope. It fades as it gets flat. */
export function hangNow(swing: Swing) {
  const angle = swing.angle();
  return {
    transform: turnedBy(angle),
    opacity: String(1 - Math.abs(Math.sin(angle)) ** ALMOST_FLAT),
    // Further down, the page leads the rope: a finger that starts on the tile has to scroll it.
    '--catchable': swing.sides().right === 'needs' ? 'auto' : 'none',
    '--leaving': String(leavingAt(angle)),
  };
}

/** Clockwise, in radians. */
export function turnedBy(angle: number): string {
  return `rotate(${angle}rad)`;
}
