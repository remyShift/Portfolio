import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LEVEL, poseAt } from './poses';
import { STOPS } from '../stops';

const still = (place: number) => poseAt({ place, floating: 0, adrift: 0 });

describe('the pose of the avatar', () => {
  it.each(STOPS)('is the one that the clothes fell in, at the stop %s', (stop) => {
    const fellIn = JSON.parse(readFileSync('models/avatar/poses.json', 'utf8')) as Record<string, unknown>;

    // When it is not: make the clothes of this stop fall again, as `models/avatar/README.md` says, then write its pose there.
    expect(still(STOPS.indexOf(stop))).toEqual(fellIn[stop]);
  });

  it('is another one at each stop', () => {
    const poses = STOPS.map((_, number) => JSON.stringify(still(number)));

    expect(new Set(poses).size).toBe(STOPS.length);
  });

  it('goes from one to the next without a jump', () => {
    const [before, halfway, after] = [still(1), still(1.5), still(2)];

    expect(halfway.leftShoulder).toBeCloseTo((before.leftShoulder + after.leftShoulder) / 2);
  });

  it.each([
    ['before the first stop', -0.4, 0],
    ['after the last one', STOPS.length + 0.5, STOPS.length - 1],
  ])('stays the closest one %s, where a page can bounce', (_, place, stop) => {
    expect(still(place)).toEqual(still(stop));
  });

  it('sways a little while the avatar floats', () => {
    const [atFirst, later] = [still(1), poseAt({ place: 1, floating: 2, adrift: 0 })];

    expect(later.leftShoulder).not.toBe(atFirst.leftShoulder);
    expect(Math.abs(later.leftShoulder - atFirst.leftShoulder)).toBeLessThan(0.2);
  });

  it.each(STOPS.map((stop, number) => [stop, number] as const))(
    'tips over without gravity, even for who sees it still: %s',
    (_, place) => {
      const adrift = poseAt({ place, floating: 0, adrift: 1 });

      expect(still(place).tip).toBe(0);
      expect(Math.abs(adrift.tip)).toBeGreaterThan(0.4);
      expect(Math.abs(adrift.lean - still(place).lean)).toBeGreaterThan(0.4);
    },
  );

  it.each(STOPS)(
    'never raises an arm over its shoulder, even without gravity, where its sleeve would tear: %s',
    (stop) => {
      const seconds = Array.from({ length: 120 }, (_, second) => second);

      const shoulders = seconds.flatMap((floating) => {
        const { leftShoulder, rightShoulder } = poseAt({ place: STOPS.indexOf(stop), floating, adrift: 1 });
        return [leftShoulder, rightShoulder];
      });

      expect(Math.max(...shoulders)).toBeLessThanOrEqual(LEVEL);
    },
  );
});
