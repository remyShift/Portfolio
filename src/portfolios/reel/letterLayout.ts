// Of the window: what the letters take of its width, and how large they are at most next to its height.
const WIDEST = 0.86;
const LARGEST = 0.62;
const MIDDLE = 0.5;
// The size in pixels at which the letters are measured.
const MEASURED_AT = 100;

// The drawing of the sleeper: its height for its width, and where the ground is, from its top.
const SLEEPER = { ratio: 0.7, ground: 0.657 };
// Of the width of the letters. He starts past the accent of the É, whatever the language.
const SLEEPER_START = 0.4;
const SLEEPER_WIDTH = 0.57;

interface LettersOfAFrame {
  text: string;
  hasSleeper: boolean;
  window: { width: number; height: number };
  /** The width of a text and the height of its capitals, in letters of 100 pixels. */
  measure: (text: string) => { width: number; height: number };
}

/** Where the letters of a frame go in its window, and who sleeps on them. */
export function layLetters({ text, hasSleeper, window, measure }: LettersOfAFrame) {
  const measured = measure(text);
  const size = Math.min((window.width * WIDEST * MEASURED_AT) / measured.width, window.height * LARGEST);
  const enlarged = size / MEASURED_AT;
  const [width, height] = [measured.width * enlarged, measured.height * enlarged];
  const left = (window.width - width) * MIDDLE;

  const sleeperWidth = width * SLEEPER_WIDTH;
  const sleeperHeight = sleeperWidth * SLEEPER.ratio;
  const standing = hasSleeper ? sleeperHeight * SLEEPER.ground : 0;
  const baseline = (window.height + height + standing) * MIDDLE;
  const top = baseline - height;
  return {
    size,
    left,
    width,
    top,
    baseline,
    sleeper: {
      x: left + width * SLEEPER_START,
      y: top - standing,
      width: sleeperWidth,
      height: sleeperHeight,
      ground: SLEEPER.ground,
    },
  };
}
