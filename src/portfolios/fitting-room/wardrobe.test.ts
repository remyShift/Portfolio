import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMES_WITH_THE_AVATAR, modelOfOutfit, outfitAt, STOPS_WITH_OUTFIT } from './wardrobe';
import { STOPS } from './stops';

describe('the wardrobe', () => {
  it('has another outfit for each stop', () => {
    const outfits = STOPS.map((stop) => JSON.stringify(outfitAt(stop)));

    expect(new Set(outfits).size).toBe(STOPS.length);
  });

  it('has a model for each outfit, but the one that the avatar comes in', () => {
    const models = STOPS_WITH_OUTFIT.map(modelOfOutfit);

    expect([COMES_WITH_THE_AVATAR, ...STOPS_WITH_OUTFIT]).toEqual([...STOPS]);
    expect(new Set(models).size).toBe(STOPS.length - 1);
    for (const model of models) expect(existsSync(`public${model}`)).toBe(true);
  });
});
