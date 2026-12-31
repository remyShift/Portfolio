import { describe, expect, it } from 'vitest';
import { traceLine } from './line';
import { buildStairs } from './stairs';

describe('the stairs of the career', () => {
  it('have one tread for each step, from the lowest to the highest, on the line', () => {
    const { stroke, treads } = buildStairs(3);
    const line = traceLine([stroke]);

    expect(treads).toHaveLength(3);
    treads.forEach((tread, step) => {
      const before = treads[step - 1];
      if (before) expect(tread.y).toBeGreaterThan(before.y);
      const nearest = Math.min(...line.map(({ x, y }) => Math.hypot(x - tread.x, y - tread.y)));
      expect(nearest).toBeLessThan(0.02);
    });
  });
});
