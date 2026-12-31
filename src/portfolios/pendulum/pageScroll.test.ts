import { describe, expect, it } from 'vitest';
import { crossingAt, pageLengthFor, scrollToStop } from './pageScroll';

const LAST_STOP = 12;

describe('where the page is among the questions', () => {
  it('starts at the home page, before the first question', () => {
    expect(crossingAt(0, LAST_STOP)).toEqual({ from: 0, swung: 0 });
  });

  it('waits a little at a stop, so that nobody has to aim', () => {
    expect(crossingAt(1.3, LAST_STOP)).toEqual({ from: 1, swung: 0 });
  });

  it('swings from a stop to the next as the page scrolls', () => {
    const halfway = crossingAt(0.35 + 0.425, LAST_STOP);

    expect(halfway.from).toBe(0);
    expect(halfway.swung).toBeCloseTo(0.5);
  });

  it('goes no further than its two ends, even when a phone pulls the page beyond them', () => {
    expect(crossingAt(-0.2, LAST_STOP)).toEqual({ from: 0, swung: 0 });
    expect(crossingAt(pageLengthFor(LAST_STOP) + 3, LAST_STOP)).toEqual({ from: LAST_STOP, swung: 0 });
  });

  it.each([1, 2, LAST_STOP])('says how far to scroll to rest at stop %i', (stop) => {
    expect(crossingAt(scrollToStop(stop), LAST_STOP)).toEqual({ from: stop, swung: 0 });
  });
});
