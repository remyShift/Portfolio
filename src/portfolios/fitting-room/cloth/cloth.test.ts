import { describe, expect, it } from 'vitest';
import { weaveCage } from './cage';
import { createCloth, type Push, STILL } from './cloth';
import { placeIn } from './places';
import { createSheet } from './sheet';

const SECOND = 1;
const IMAGE = 1 / 60;
const SIDEWAYS: Push = { ...STILL, wind: [6, 0, 0] };
const WEIGHTLESS: Push = { ...STILL, weight: [0, 23, 0] };

/** A curtain one unit wide and two high, held by its top, and what is behind it. */
function hangCurtain({ wallBehind }: { wallBehind?: number } = {}) {
  const cage = weaveCage(createSheet({ wide: 1, high: 2, step: 0.1 }), 0.25);
  const all = Array.from({ length: cage.points.length / 3 }, (_, point) => point);
  const upAt = (point: number) => placeIn(cage.points, point)[1];
  const cloth = createCloth(cage, {
    hold: (point) => (upAt(point) > -0.05 ? 1 : 0),
    wall: () => (wallBehind === undefined ? undefined : { out: [0, 0, 1], away: wallBehind }),
  });
  const bottom = all.toSorted((one, other) => upAt(one) - upAt(other)).slice(0, 3);
  const top = all.filter((point) => upAt(point) > -0.05);
  const meanMove = (points: number[], axis: number) =>
    points.reduce(
      (sum, point) => sum + (cloth.points[3 * point + axis] ?? 0) - (cage.points[3 * point + axis] ?? 0),
      0,
    ) / points.length;
  const pushFor = (seconds: number, push: Push) => {
    for (let passed = 0; passed < seconds; passed += IMAGE) cloth.follow(push, IMAGE);
  };
  const stretch = () =>
    Math.max(
      ...cage.links
        .filter(({ isNear }) => isNear)
        .map(({ from, to, length }) => {
          const [one, other] = [placeIn(cloth.points, from), placeIn(cloth.points, to)];
          return Math.hypot(one[0] - other[0], one[1] - other[1], one[2] - other[2]) / length;
        }),
    );
  return { cloth, cage, all, bottom, top, meanMove, pushFor, stretch };
}

describe('a cloth that hangs', () => {
  it('stays as it fell when nothing pushes it', () => {
    const { cloth, cage, pushFor } = hangCurtain();

    pushFor(SECOND, STILL);

    cloth.points.forEach((place, index) => expect(place).toBeCloseTo(cage.points[index] ?? NaN, 5));
  });

  it('goes with the wind at its free end, and holds where it is held', () => {
    const { bottom, top, meanMove, pushFor } = hangCurtain();

    pushFor(SECOND, SIDEWAYS);

    expect(meanMove(bottom, 0)).toBeGreaterThan(0.05);
    expect(Math.abs(meanMove(top, 0))).toBeLessThan(0.01);
  });

  it('does not stretch: a cloth is no rubber', () => {
    const { pushFor, stretch } = hangCurtain();

    pushFor(SECOND, { ...STILL, wind: [20, 0, 10] });

    expect(stretch()).toBeLessThan(1.05);
  });

  it('comes back as it fell once the wind stops, without swinging for long', () => {
    const { bottom, meanMove, pushFor } = hangCurtain();
    pushFor(SECOND, SIDEWAYS);

    pushFor(3 * SECOND, STILL);

    expect(Math.abs(meanMove(bottom, 0))).toBeLessThan(0.01);
  });

  it('rises when gravity lets it go', () => {
    const { bottom, meanMove, pushFor } = hangCurtain();

    pushFor(2 * SECOND, { ...WEIGHTLESS, wind: [0, 0, 1] });

    expect(meanMove(bottom, 1)).toBeGreaterThan(0.05);
  });

  it('never goes through the body that is behind it', () => {
    const { cloth, all, pushFor } = hangCurtain({ wallBehind: 0.1 });

    pushFor(SECOND, { ...STILL, wind: [0, 0, -30] });

    all.forEach((point) => expect(placeIn(cloth.points, point)[2]).toBeGreaterThan(-0.101));
  });

  it('moves as much on a slow screen as on a fast one', () => {
    const [fast, slow] = [hangCurtain(), hangCurtain()];

    for (let image = 0; image < 60; image++) fast.cloth.follow(SIDEWAYS, 1 / 120);
    for (let image = 0; image < 15; image++) slow.cloth.follow(SIDEWAYS, 1 / 30);

    expect(slow.meanMove(slow.bottom, 0)).toBeCloseTo(fast.meanMove(fast.bottom, 0), 2);
  });
});
