import { describe, expect, it } from 'vitest';
import { SCREEN_WIDTH } from './pixels';
import { trailPoints } from './geography';

describe('the trail drawn for a career of any length', () => {
  it('goes down by the same height from a step to the next, from under the camp', () => {
    const heights = trailPoints(12).map(([, y]) => y);

    expect(heights).toHaveLength(12);
    expect(heights.slice(0, 3)).toEqual([206, 290, 374]);
    expect(heights.at(-1)).toBe(206 + 11 * 84);
  });

  it('turns to the other side at each step', () => {
    const sides = trailPoints(12).map(([x]) => Math.sign(x - SCREEN_WIDTH / 2));

    for (const [index, side] of sides.slice(1).entries()) expect(side).toBe(-(sides[index] ?? 0));
  });

  it('leaves the steps of the past where they turned when a new one comes', () => {
    const sidesOf = (count: number) => trailPoints(count).map(([x]) => x);

    expect(sidesOf(11).slice(1)).toEqual(sidesOf(10));
  });
});
