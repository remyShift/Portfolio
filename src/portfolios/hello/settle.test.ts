import { describe, expect, it } from 'vitest';
import { draw, trace } from './drawings';
import { greetingsFrom } from './greetings';
import { type Line, traceLine } from './line';
import { settle } from './settle';

const PHONE = { width: 3, height: 6.4 };
const DESKTOP = { width: 11.4, height: 6.4 };
const WORDS = greetingsFrom('fr').map(({ strokes }) => traceLine(strokes));
const BOOK = trace(draw('kasten'));

function edgesOf(line: Line) {
  const [xs, ys] = [line.map(({ x }) => x), line.map(({ y }) => y)];
  return { left: Math.min(...xs), right: Math.max(...xs), bottom: Math.min(...ys), top: Math.max(...ys) };
}

describe('the line on the screen', () => {
  it.each([PHONE, DESKTOP])('shows every greeting whole, across the upper part of a screen of $width', (screen) => {
    for (const word of WORDS) {
      const { left, right, bottom, top } = edgesOf(settle(word, 'word', screen));

      expect(left).toBeGreaterThan(-screen.width / 2);
      expect(right).toBeLessThan(screen.width / 2);
      expect(bottom).toBeGreaterThan(-screen.height / 4);
      expect(top).toBeLessThan(screen.height / 2);
    }
  });

  it('leaves the right half of a wide screen to what is told beside a drawing', () => {
    const { left, right, bottom, top } = edgesOf(settle(BOOK, 'drawing', DESKTOP));

    expect(left).toBeGreaterThan(-DESKTOP.width / 2);
    expect(right).toBeLessThan(0);
    expect(Math.abs(top + bottom)).toBeLessThan(0.01);
  });

  it('leaves the lower half of a phone to what is told under a drawing', () => {
    const { bottom, top } = edgesOf(settle(BOOK, 'drawing', PHONE));

    expect(bottom).toBeGreaterThan(0);
    expect(top).toBeLessThan(PHONE.height / 2);
  });

  it('is as thick as it is large', () => {
    const inkOn = (screen: typeof PHONE) => settle(BOOK, 'drawing', screen)[0]!.ink;
    const widthOn = (screen: typeof PHONE) => {
      const { left, right } = edgesOf(settle(BOOK, 'drawing', screen));
      return right - left;
    };

    expect(inkOn(DESKTOP) / inkOn(PHONE)).toBeCloseTo(widthOn(DESKTOP) / widthOn(PHONE), 5);
  });
});
