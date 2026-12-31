import { describe, expect, it } from 'vitest';
import { STOPS } from './stops';
import { outfitAt } from './wardrobe';

describe('the wardrobe', () => {
  it('has another outfit for each stop', () => {
    const outfits = STOPS.map((stop) => JSON.stringify(outfitAt(stop)));

    expect(new Set(outfits).size).toBe(STOPS.length);
  });
});
