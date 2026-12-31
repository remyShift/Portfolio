import { describe, expect, it } from 'vitest';
import { stepRead } from './stepRead';

describe('the step of the career that is read', () => {
  const HEIGHTS = [100, 300, 100];

  it('goes from the first to the last as the list passes, each for as long as it is high', () => {
    expect([0, 0.15, 0.3, 0.7, 0.9, 1].map((passed) => stepRead(passed, HEIGHTS))).toEqual([0, 0, 1, 1, 2, 2]);
  });
});
