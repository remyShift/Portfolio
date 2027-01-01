import { MathUtils } from 'three';
import { describe, expect, it } from 'vitest';
import { helicopterAt, parachuteAt } from './flights';
import { frameAt } from './framing';
import { FIRST_SEEN, roundAfter } from '../patrol';

const SCREENS = [
  ['a phone', 390 / 844],
  ['a wide screen', 16 / 9],
] as const;
const ROWS = 4;
const [TAGS, PATCHES] = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9],
];
/** Where the police is around him once it has flown this long at a place. */
function roundAt(place: number, flying: number) {
  let round = FIRST_SEEN;
  for (let past = 0; past < flying; past += 0.1) round = roundAfter(round, 0.1, place);
  return round;
}
/** Half of what there is to read at a stop, as it is seen from as close as he is. */
const TAG = 0.6;
const ROW_OF_PATCHES = 1.1;

describe.each(SCREENS)('Volvic under his parachute, on %s', (_, aspect) => {
  const at = (place: number, arrived = 1) =>
    parachuteAt({ place, time: 0, flying: 0, round: 0, arrived }, { aspect, rows: ROWS });

  it('shows him whole at each stop', () => {
    for (const stop of [0, ...TAGS, ...PATCHES]) {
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
    // On a phone, he comes down between both legs.
    for (const stop of aspect > 1 ? [...TAGS, ...PATCHES].slice(0, -1) : TAGS.slice(0, -1)) {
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
    TIMES.map((time) =>
      helicopterAt({ place, time, flying: time, round: roundAt(place, time), arrived: 1 }, { aspect, rows: ROWS }),
    );

  it('comes from the left of the screen, without a jump', () => {
    const at = (arrived: number) =>
      helicopterAt({ place: 0, time: 0, flying: 0, round: 0, arrived }, { aspect, rows: ROWS });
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

describe('a wide screen', () => {
  const WIDE = { aspect: 16 / 9, rows: ROWS };

  it('has Volvic beside what there is to read at each stop', () => {
    for (const [stops, half] of [
      [TAGS, TAG],
      [PATCHES, ROW_OF_PATCHES],
    ] as const) {
      for (const stop of stops) {
        const { x, size } = parachuteAt({ place: stop, time: 0, flying: 0, round: 0, arrived: 1 }, WIDE);

        // His canopy is two thirds as wide as he is high with it.
        expect(Math.abs(x) - size / 3).toBeGreaterThan(half);
      }
    }
  });

  it('has the helicopter point its nose at him all along its way in', () => {
    for (const arrived of [0, 0.3, 0.7, 1]) {
      const { x, z, turn } = helicopterAt({ place: 0, time: 0, flying: 0, round: 0, arrived }, WIDE);

      expect(turn).toBeCloseTo(Math.atan2(-x, -z));
    }
  });

  it('sees the helicopter go all around his neck, where his head should be', () => {
    const flights = Array.from({ length: 60 }, (_, step) =>
      helicopterAt({ place: 0, time: 0, flying: step * 0.5, round: 0, arrived: 1 }, WIDE),
    );

    expect(Math.max(...flights.map(({ z }) => z))).toBeGreaterThan(1.5);
    expect(Math.min(...flights.map(({ z }) => z))).toBeLessThan(-1.5);
  });
});

/** Who flies around him has nowhere to be on his sides on a phone: where they are seen there, in parts of the screen. */
describe('who flies around him on a phone', () => {
  const aspect = 393 / 741;
  const screen = { aspect, rows: ROWS };
  /** From its bottom left corner, 0 to 1 each way. */
  const onScreen = (place: number, { x, y, z }: { x: number; y: number; z: number }) => {
    const { height, tall } = frameAt(place, screen);
    const seen = tall - 2 * (z - 1) * Math.tan(MathUtils.degToRad(13));
    return { across: 0.5 + x / (seen * aspect), up: 0.5 + (y - height) / seen, seen };
  };
  const SHOULDERS = 2;
  const WHERE_HIS_LEGS_PART = -3.7;
  // Safari hides this much of the page under its bar when it is open.
  const BAR = 0.05;

  it('shows Volvic whole at each stop', () => {
    for (const stop of [0, ...TAGS, ...PATCHES]) {
      const flight = parachuteAt({ place: stop, time: 0, flying: 0, round: 0, arrived: 1 }, screen);
      const { across, up, seen } = onScreen(stop, flight);
      const [high, halfWide] = [flight.size / seen, flight.size / 3 / seen / aspect];

      expect(high).toBeGreaterThan(0.18);
      expect(up).toBeGreaterThan(BAR);
      expect(up + high).toBeLessThan(1);
      expect(Math.abs(across - 0.5) + halfWide).toBeLessThan(0.5);
    }
  });

  it('keeps Volvic over the letters of the city at the last row, before he lands on them', () => {
    const place = PATCHES.at(-1)!;
    const { up } = onScreen(place, parachuteAt({ place, time: 0, flying: 0, round: 0, arrived: 1 }, screen));

    // The letters stand before him there, and would hide him.
    expect(up).toBeGreaterThan(0.18);
  });

  const policeAt = (place: number, flying: number) => {
    const flight = helicopterAt({ place, time: flying, flying, round: roundAt(place, flying), arrived: 1 }, screen);
    const { across, up, seen } = onScreen(place, flight);
    const halfLong = flight.size / 2 / seen / aspect;
    return { flight, up, halfLong, isInView: Math.abs(across - 0.5) + halfLong < 0.53 };
  };
  const MINUTE = Array.from({ length: 120 }, (_, step) => step * 0.5);

  it.each(TAGS)('keeps the helicopter in view under the tag of stop %d, where he is wider than the screen', (place) => {
    // Why not the first second: it is still coming.
    for (const { up, halfLong, isInView } of MINUTE.slice(2).map((flying) => policeAt(place, flying))) {
      expect(isInView).toBe(true);
      expect(halfLong * 2).toBeGreaterThan(0.35);
      expect(up).toBeGreaterThan(BAR + 0.05);
      expect(up).toBeLessThan(0.9);
    }
  });

  describe.each([0, ...PATCHES, 10])('the helicopter, at stop %d', (place) => {
    const flights = MINUTE.map((flying) => policeAt(place, flying));

    it('goes all around him', () => {
      const depths = flights.map(({ flight }) => flight.z);

      expect(Math.max(...depths)).toBeGreaterThan(1.5);
      expect(Math.min(...depths)).toBeLessThan(-1.5);
    });

    it('goes behind where he lets it be seen: over his shoulders, or between his legs', () => {
      const behind = flights.reduce((far, { flight }) => (flight.z < far.z ? flight : far), flights[0]!.flight);

      if (place === 0) expect(behind.y).toBeGreaterThan(SHOULDERS);
      else expect(behind.y).toBeLessThan(WHERE_HIS_LEGS_PART);
    });

    it('takes its time before him, and hurries where the screen does not show it', () => {
      const before = flights.filter(({ flight, isInView }) => flight.z > 0 && isInView);

      expect(before.length / flights.length).toBeGreaterThan(0.3);
      for (const { up } of before) {
        expect(up).toBeGreaterThan(BAR + 0.05);
        expect(up).toBeLessThan(0.9);
      }
    });

    it('is before him when it comes', () => {
      expect(policeAt(place, 0)).toMatchObject({ isInView: true });
      expect(policeAt(place, 3)).toMatchObject({ isInView: true });
    });
  });

  describe.each([
    [0, 1],
    [1, 0],
    [5, 6],
    [6, 5],
  ])('while the page goes from stop %d to stop %d', (start, end) => {
    it.each([0, 1, 2, 3, 4, 5, 6])('never jumps and never goes through him, %d radians further around him', (from) => {
      let round = FIRST_SEEN + from;
      const flights = Array.from({ length: 240 }, (_, image) => {
        const place = MathUtils.lerp(start, end, MathUtils.smoothstep(image, 30, 150));
        round = roundAfter(round, 1 / 60, place);
        return helicopterAt({ place, time: 0, flying: 0, round, arrived: 1 }, screen);
      });

      for (const { x, z, size } of flights) {
        const closer = 1 - size / 2 / Math.hypot(x, z);
        expect(Math.abs(x) * closer > 1.85 || Math.abs(z) * closer > 0.85).toBe(true);
      }
      const steps = flights.slice(1).map(({ x, z }, image) => Math.hypot(x - flights[image]!.x, z - flights[image]!.z));
      expect(Math.max(...steps)).toBeLessThan(0.15);
    });
  });

  it.each(TAGS)('keeps both apart, under the tag of stop %d', (place) => {
    const when = { place, time: 0, flying: 0, round: 0, arrived: 1 };

    expect(Math.sign(helicopterAt(when, screen).x)).toBe(-Math.sign(parachuteAt(when, screen).x));
  });
});
