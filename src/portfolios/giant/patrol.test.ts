import { expect, it } from 'vitest';
import { roundAfter } from './patrol';

const ONE_IMAGE = 1 / 60;
const [COLLAR, FIRST_TAG, FIRST_PATCHES] = [0, 1, 6];
const TURN = 2 * Math.PI;

/** Every angle it goes through, from this one. */
function patrol(from: number, place: number, seconds: number) {
  const angles = [from];
  for (let past = 0; past < seconds; past += ONE_IMAGE) angles.push(roundAfter(angles.at(-1)!, ONE_IMAGE, place));
  return angles;
}

it('goes around him, turn after turn, at the collar and at the jeans', () => {
  for (const place of [COLLAR, FIRST_PATCHES]) expect(patrol(0, place, 40).at(-1)).toBeGreaterThan(2 * TURN);
});

it('comes back before him by his side and stays there, once the page is at a tag', () => {
  for (const from of [-0.5, 0.5, 2, Math.PI, 4, TURN + 3]) {
    const angles = patrol(from, FIRST_TAG, 10);

    expect(Math.cos(angles.at(-1)!)).toBeCloseTo(1);
    expect(angles.at(-1)).toBe(angles.at(-2));
    const steps = angles.slice(1).map((angle, image) => Math.abs(angle - angles[image]!));
    expect(Math.max(...steps)).toBeLessThan(0.02);
  }
});
