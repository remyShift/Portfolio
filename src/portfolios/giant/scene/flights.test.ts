import { MathUtils } from 'three';
import { describe, expect, it } from 'vitest';
import { helicopterAt, parachuteAt } from './flights';
import { frameAt } from './framing';

const SCREENS = [
  ['a phone', 390 / 844],
  ['a wide screen', 16 / 9],
] as const;
const ROWS = 4;
const [TAGS, PATCHES] = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9],
];
/** Half of what there is to read at a stop, as it is seen from as close as he is. */
const TAG = 0.6;
const ROW_OF_PATCHES = 1.1;

describe.each(SCREENS)('Volvic under his parachute, on %s', (_, aspect) => {
  const at = (place: number, arrived = 1) => parachuteAt({ place, time: 0, arrived }, { aspect, rows: ROWS });

  it('hangs beside what there is to read at each stop', () => {
    for (const [stops, half] of [
      [TAGS, TAG],
      [PATCHES, ROW_OF_PATCHES],
    ] as const) {
      for (const stop of stops) {
        const { x, size } = at(stop);

        // His canopy is two thirds as wide as he is high with it.
        expect(Math.abs(x) - size / 3).toBeGreaterThan(half);
      }
    }
  });

  it('shows him whole at the collar, and at each stop of a wide screen', () => {
    for (const stop of aspect > 1 ? [0, ...TAGS, ...PATCHES] : [0]) {
      const { x, z, size } = at(stop);
      const { tall } = frameAt(stop, { aspect, rows: ROWS });
      // The frame is measured at a depth of 1. He is closer, so he has a little less room.
      const seen = tall / 2 - (z - 1) * Math.tan(MathUtils.degToRad(13));

      expect(Math.abs(x) + size / 3).toBeLessThan(seen * aspect);
    }
  });

  it('comes from over the screen, without a jump', () => {
    for (const stop of [0, ...TAGS, ...PATCHES]) {
      const { height, tall } = frameAt(stop, { aspect, rows: ROWS });

      expect(at(stop, 0).y).toBeGreaterThan(height + tall / 2);
      expect(at(stop, 0.99).y - at(stop, 1).y).toBeLessThan(0.01);
    }
  });

  it('comes across the screen each time the page goes to the next stop', () => {
    for (const stop of [...TAGS, ...PATCHES].slice(0, -1)) {
      expect(Math.sign(at(stop + 1).x)).toBe(-Math.sign(at(stop).x));
      expect(Math.abs(at(stop + 0.5).x)).toBeLessThan(0.3);
    }
  });

  it('goes down as far as the page does', () => {
    const heights = [...TAGS, ...PATCHES].map((stop) => at(stop).y);

    expect(heights.at(-1)).toBeLessThan(heights[0]! - 4);
  });
});

describe.each(SCREENS)('the helicopter of the police, on %s', (_, aspect) => {
  const TIMES = Array.from({ length: 60 }, (_, step) => step * 0.5);
  const flightsAt = (place: number) =>
    TIMES.map((time) => helicopterAt({ place, time, arrived: 1 }, { aspect, rows: ROWS }));

  it('goes all around his neck, where his head should be', () => {
    const flights = flightsAt(0);

    expect(Math.max(...flights.map(({ z }) => z))).toBeGreaterThan(1.5);
    expect(Math.min(...flights.map(({ z }) => z))).toBeLessThan(-1.5);
  });

  it('comes from the left of the screen, without a jump', () => {
    const at = (arrived: number) => helicopterAt({ place: 0, time: 0, arrived }, { aspect, rows: ROWS });
    const edge = (frameAt(0, { aspect, rows: ROWS }).tall * aspect) / 2;

    expect(at(0).x + at(0).size / 2).toBeLessThan(-edge);
    expect(at(1).x - at(0.99).x).toBeLessThan(0.01);
  });

  it('never flies through him', () => {
    for (const place of [0, 0.3, 0.6, ...TAGS, ...PATCHES, 10]) {
      for (const { x, z, size } of flightsAt(place)) {
        // Its nose, which is the closest to him.
        const closer = 1 - size / 2 / Math.hypot(x, z);
        const isBeside = Math.abs(x) * closer > 1.85;
        const isBeforeOrBehind = Math.abs(z) * closer > 0.85;

        expect(isBeside || isBeforeOrBehind).toBe(true);
      }
    }
  });
});

it('the helicopter is already there when a phone opens the page', () => {
  const { x, size } = helicopterAt({ place: 0, time: 0, arrived: 1 }, { aspect: 390 / 844, rows: ROWS });

  expect(Math.abs(x) + size / 4).toBeLessThan(1);
});
