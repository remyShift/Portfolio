import { describe, expect, it } from 'vitest';
import { type Stop, STOPS } from '../stops';
import { frameAt, type RoomOnScreen } from './framing';

const PHONE = { width: 390, height: 844 };
const TABLET = { width: 1024, height: 768 };
const HALF_A_MONITOR = { width: 960, height: 1040 };
const LAPTOP = { width: 1440, height: 900 };

const room = (screen: RoomOnScreen['screen'], topOfWords = 0): RoomOnScreen => ({
  screen,
  topOfWords: () => topOfWords,
});
const at = (stop: Stop) => STOPS.indexOf(stop);

describe('the place of the avatar on the screen', () => {
  it('is over the words on a phone', () => {
    const topOfWords = 464;

    const { y, height } = frameAt(at('kasten'), room(PHONE, topOfWords));

    expect(y + height / 2).toBeLessThanOrEqual(topOfWords);
    expect(y - height / 2).toBeGreaterThan(0);
  });

  it('takes the room that shorter words leave', () => {
    const [short, long] = [frameAt(at('kasten'), room(PHONE, 640)), frameAt(at('kasten'), room(PHONE, 420))];

    expect(short.height).toBeGreaterThan(long.height);
  });

  it('is in the middle of a wide screen, whatever the words beside it', () => {
    expect(frameAt(at('kasten'), room(LAPTOP, 500)).x).toBe(LAPTOP.width / 2);
  });

  it('keeps its open arms away from the words on a tablet on its side', () => {
    const wordsEnd = TABLET.width * 0.34 + 16;

    const { x, height } = frameAt(at('kasten'), room(TABLET));

    expect(x - (height * 0.66) / 2).toBeGreaterThanOrEqual(wordsEnd);
  });

  it('keeps its legs away from the words of the first stop, which are on the right', () => {
    const wordsStart = TABLET.width * 0.66 - 16;

    const { x, height } = frameAt(at('name'), room(TABLET));

    expect(x + (height * 0.66) / 2).toBeLessThanOrEqual(wordsStart);
  });

  it.each(['name', 'kasten', 'career'] as const)('keeps both hands on a screen that is almost a square: %s', (stop) => {
    const { x, height } = frameAt(at(stop), room(HALF_A_MONITOR));

    expect(x - (height * 0.66) / 2).toBeGreaterThanOrEqual(0);
    expect(x + (height * 0.66) / 2).toBeLessThanOrEqual(HALF_A_MONITOR.width);
  });

  it('leaves the left of a wide screen to the career', () => {
    expect(frameAt(at('career'), room(LAPTOP)).x).toBeGreaterThan(LAPTOP.width * 0.7);
  });

  it('goes from one to the other without a jump', () => {
    const [before, halfway, after] = [5, 5.5, 6].map((place) => frameAt(place, room(LAPTOP)).x);

    expect(halfway).toBeCloseTo(((before ?? 0) + (after ?? 0)) / 2);
  });
});
