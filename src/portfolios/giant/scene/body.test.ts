import { describe, expect, it } from 'vitest';
import { FLOOR, rowAt, WAIST } from './body';

describe('the rows of patches', () => {
  it('go down the jeans, however long the career gets', () => {
    for (const count of [1, 4, 7]) {
      const heights = Array.from({ length: count }, (_, row) => rowAt(row, count));

      expect(heights).toEqual(heights.toSorted((one, other) => other - one));
      expect(heights[0]).toBeLessThan(WAIST);
      expect(heights.at(-1)).toBeGreaterThan(FLOOR + 1.4);
    }
  });
});
