import { describe, expect, it } from 'vitest';
import { dropsOn } from './drops';

const WIDE = { width: 11.4, height: 6.4 };
const PHONE = { width: 3, height: 6.4 };

describe('the drops on the waves', () => {
  it('are on the screen wherever the page is, small beside the line', () => {
    for (const scrolled of [0, 3.7, 20, 61.3]) {
      const seen = dropsOn(WIDE, scrolled).filter(({ y }) => Math.abs(y) < WIDE.height / 2);

      expect(seen.length, `${scrolled}`).toBeGreaterThan(5);
      for (const { x, radius } of seen) {
        expect(Math.abs(x)).toBeLessThan(WIDE.width / 2);
        expect(radius).toBeLessThan(0.15);
      }
    }
  });

  it('go up with the page, the large ones faster', () => {
    const [before, after] = [dropsOn(WIDE, 0), dropsOn(WIDE, 0.1)];
    const climbs = before.map(({ y, radius }, index) => ({ radius, climb: after[index]!.y - y }));

    const sorted = climbs.filter(({ climb }) => climb > 0).toSorted((one, other) => one.radius - other.radius);
    expect(sorted.length).toBeGreaterThan(climbs.length / 2);
    expect(sorted.at(-1)!.climb).toBeGreaterThan(sorted[0]!.climb);
  });

  it('stay with the waves for who prefers less motion', () => {
    const climb = 0.05 * WIDE.height;
    const [before, after] = [0, 0.05].map((scrolled) => dropsOn(WIDE, scrolled, { prefersLessMotion: true }));

    const climbs = before!.map(({ y }, index) => after![index]!.y - y).filter((moved) => moved > 0);
    for (const moved of climbs) expect(moved).toBeCloseTo(climb, 5);
  });

  it('leave and come back out of sight', () => {
    for (let scrolled = 0; scrolled < 6; scrolled += 0.005) {
      const [before, after] = [dropsOn(PHONE, scrolled), dropsOn(PHONE, scrolled + 0.005)];
      before.forEach(({ y, radius }, index) => {
        if (after[index]!.y > y) return;
        expect(y - radius).toBeGreaterThan(PHONE.height / 2);
        expect(after[index]!.y + radius).toBeLessThan(-PHONE.height / 2);
      });
    }
  });

  it('are fewer on a narrow screen', () => {
    expect(dropsOn(PHONE, 0).length).toBeLessThan(dropsOn(WIDE, 0).length);
  });
});
