import { describe, expect, it } from 'vitest';
import { FLOOR, rowAt } from './body';
import { frameAt, isUpright } from './framing';

const ROWS = 4;
const PHONE = { aspect: 390 / 844, rows: ROWS };
const WIDE = { aspect: 16 / 9, rows: ROWS };
const SHOES = 10;

describe('the city at his feet', () => {
  it.each([
    ['a tablet on its side', 1180 / 820],
    ['a laptop', 16 / 10],
    ['a wide screen', 21 / 9],
  ])('shows from Fourvière to the Part-Dieu on %s', (_, aspect) => {
    expect(frameAt(SHOES, { aspect, rows: ROWS }).tall * aspect).toBeGreaterThan(4.6);
  });

  it.each([
    ['a long phone', 390 / 844],
    ['a short phone', 360 / 640],
    ['a tablet', 820 / 1180],
    ['a square screen', 1],
  ])('shows down to the name of the city on %s', (_, aspect) => {
    expect(frameAt(SHOES, { aspect, rows: ROWS }).tall).toBeGreaterThan(5.5);
  });

  it('is laid out as on a phone when the screen is nearly square', () => {
    expect(isUpright(1)).toBe(true);
    expect(isUpright(4 / 3)).toBe(false);
  });
});

describe.each([
  ['a phone', PHONE],
  ['a wide screen', WIDE],
])('the frame on %s', (_, screen) => {
  const edgesAt = (place: number) => {
    const { height, tall } = frameAt(place, screen);
    return { top: height + tall / 2, bottom: height - tall / 2, side: (tall * screen.aspect) / 2 };
  };

  it('holds the whole tag of a project', () => {
    const { top, bottom, side } = edgesAt(3);

    expect(top).toBeGreaterThan(1.3);
    expect(bottom).toBeLessThan(-0.15);
    expect(side).toBeGreaterThan(0.6);
  });

  it('holds both patches of each row, in the middle of it', () => {
    for (let row = 0; row < ROWS; row++) {
      const { height } = frameAt(6 + row, screen);

      expect(height).toBeCloseTo(rowAt(row, ROWS));
      expect(edgesAt(6 + row).side).toBeGreaterThan(1.25);
    }
  });

  it('ends on both shoes, seen from above, with the ground under them', () => {
    expect(frameAt(SHOES, screen).above).toBeGreaterThan(1);
    expect(edgesAt(SHOES).side).toBeGreaterThan(1.25);
    expect(edgesAt(SHOES).bottom).toBeLessThan(FLOOR);
  });

  it('never goes over the neck, since the head is not shown', () => {
    for (let place = 0; place <= SHOES; place += 0.25) expect(edgesAt(place).top).toBeLessThan(2.6);
  });
});
