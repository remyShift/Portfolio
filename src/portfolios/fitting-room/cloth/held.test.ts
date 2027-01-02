import { describe, expect, it } from 'vitest';
import { heldAt } from './held';

const ON_THE_SKIN = 0.01;
const IN_THE_AIR = 0.3;
const [COLLAR, BELLY] = [1.5, 0.2];
const [BELT, KNEE, HEM] = [0.15, -1.2, -2.35];

describe('how a garment holds on him', () => {
  it('is all of it at the collar and at the belt, whatever pushes', () => {
    expect(heldAt('Top', { height: COLLAR, away: ON_THE_SKIN })).toBe(1);
    expect(heldAt('Trousers', { height: BELT, away: ON_THE_SKIN })).toBe(1);
  });

  it('is a little where the cloth lies on him, and nothing where it hangs', () => {
    const lying = heldAt('Top', { height: BELLY, away: ON_THE_SKIN });

    expect(lying).toBeGreaterThan(0);
    expect(lying).toBeLessThan(0.2);
    expect(heldAt('Top', { height: BELLY, away: IN_THE_AIR })).toBe(0);
    expect(heldAt('Trousers', { height: KNEE, away: IN_THE_AIR })).toBe(0);
  });

  it('is a little at the bottom of the trousers too, which lies on the sneakers', () => {
    const hem = heldAt('Trousers', { height: HEM, away: IN_THE_AIR });

    expect(hem).toBeGreaterThan(0);
    expect(hem).toBeLessThan(0.2);
  });

  it('grows step by step: no fold stays where a held part meets a free one', () => {
    const heights = Array.from({ length: 80 }, (_, step) => step / 40);

    const shares = heights.map((height) => heldAt('Top', { height, away: IN_THE_AIR }));

    shares.forEach((share, step) => expect(share - (shares[step - 1] ?? 0)).toBeLessThan(0.35));
  });
});
