import { describe, expect, it } from 'vitest';
import { layLetters } from './letterLayout';

const WINDOW = { width: 900, height: 660 };
// A font where each letter is 0.7 wide, and as high.
const measure = (text: string) => ({ width: text.length * 70, height: 70 });

describe('the letters of a frame', () => {
  it('stay in the middle of the frame, whatever their number', () => {
    for (const text of ['ADA', 'TO BE CONTINUED']) {
      const { left, width, top, baseline } = layLetters({ text, hasSleeper: false, window: WINDOW, measure });

      expect(left).toBeGreaterThan(0);
      expect(left + width + left).toBeCloseTo(WINDOW.width);
      expect(top).toBeCloseTo(WINDOW.height - baseline);
    }
  });

  it('go down to leave a sleeper the room to lie on them, past the accent of the É', () => {
    const { left, width, top, baseline, sleeper } = layLetters({
      text: 'RÉMY',
      hasSleeper: true,
      window: WINDOW,
      measure,
    });

    expect(sleeper.y + sleeper.height * sleeper.ground).toBeCloseTo(top);
    expect(sleeper.y).toBeCloseTo(WINDOW.height - baseline);
    expect(sleeper.x).toBeGreaterThan(left + width * 0.38);
    expect(sleeper.x + sleeper.width).toBeLessThan(WINDOW.width - left);
  });
});
