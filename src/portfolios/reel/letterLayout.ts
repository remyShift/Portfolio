import type { Pose } from './volvic';

interface Stance {
  /** From the start of the letters, as a part of their width. */
  along: number;
  scale: number;
  /** How high he stands over the letters, as he is drawn. */
  height: number;
}

const STANCES: Record<Pose, Stance> = {
  asleep: { along: 0.68, scale: 1, height: 180 },
  walking: { along: 0.44, scale: 1, height: 284 },
  fromBehind: { along: 0.7, scale: 0.95, height: 296 },
  peeking: { along: 0.5, scale: 1.15, height: 156 },
  touching: { along: 1, scale: 0.9, height: 196 },
  dropping: { along: 1, scale: 0.9, height: 196 },
  leaving: { along: 1.07, scale: 1, height: 250 },
};

const FULL_STOP = '.';
const FULL_STOP_RADIUS = 42;
// Where his arm hangs, past the last letter, as he is drawn.
const ARM = 50;
const ARM_IN_THE_AIR = 70;
// Between the full stop and his paw, or the edge of the frame.
const NEARLY = 4;
const PAW = 21;
// Of the window: what the letters take of its width, with Volvic alone or with a full stop after them, and of its height.
const WIDEST = 0.86;
const WIDEST_BEFORE_A_STOP = 0.7;
const HIGHEST = 0.42;
const MARGIN_BEFORE_A_STOP = 0.07;
const MIDDLE = 0.5;
// Of the size that the letters are measured at.
const MEASURED_AT = 100;

interface LettersOfAFrame {
  text: string;
  pose: Pose;
  window: { width: number; height: number };
  /** The width of a text and the height of its capitals, in letters of 100 pixels. */
  measure: (text: string) => { width: number; height: number };
}

/** Where the letters of a frame go, with Volvic on them, in the pixels of its window. */
export function layLetters({ text, pose, window, measure }: LettersOfAFrame) {
  const game = text.endsWith(FULL_STOP) && (pose === 'touching' || pose === 'dropping') ? pose : null;
  const letters = game ? text.slice(0, -FULL_STOP.length) : text;
  const measured = measure(letters);
  const widest = window.width * (game ? WIDEST_BEFORE_A_STOP : WIDEST);
  const ratio = Math.min(widest / measured.width, (window.height * HIGHEST) / measured.height);
  const [width, height] = [measured.width * ratio, measured.height * ratio];

  const { along, scale, height: drawn } = STANCES[pose];
  const standing = drawn * scale;
  const baseline = (window.height + height + standing) * MIDDLE;
  const left = game ? window.width * MARGIN_BEFORE_A_STOP : (window.width - width) * MIDDLE;
  const [x, y] = [left + width * along, baseline - height];

  const radius = FULL_STOP_RADIUS;
  const held = { x: x + ARM * scale, y: baseline - radius, radius };
  const dropped = { x: window.width - radius - NEARLY, y: window.height - radius, radius };
  const reach = game === 'touching' ? held.y - radius - NEARLY - y : ARM_IN_THE_AIR * scale;
  return {
    letters,
    left,
    baseline,
    height,
    size: ratio * MEASURED_AT,
    fullStop: game && { touching: held, dropping: dropped }[game],
    /** Standing on the letters at this point. His arm goes down this far under it, when it hangs. */
    volvic: { x, y, scale, height: standing, reach, arm: reach / scale - PAW },
  };
}
