import { describe, expect, it } from 'vitest';
import { weaveCage } from './cage';
import { distanceBetween, placeIn } from './places';
import { createSheet } from './sheet';

const SPACING = 0.5;

describe('the light cage that carries a garment', () => {
  it('has far fewer points than the garment, at its places', () => {
    const sheet = createSheet({ wide: 2, high: 2, step: 0.1 });

    const cage = weaveCage(sheet, SPACING);

    expect(cage.points.length).toBeLessThan(sheet.points.length / 10);
    expect(cage.points.length).toBeGreaterThan(0);
  });

  it('says which point of the garment each of its points is on', () => {
    const sheet = createSheet({ wide: 2, high: 2, step: 0.1 });

    const { points, isOn } = weaveCage(sheet, SPACING);

    isOn.forEach((point, index) => expect(placeIn(sheet.points, point)).toEqual(placeIn(points, index)));
    expect(isOn.length).toBe(points.length / 3);
  });

  it('carries each point of the garment with the points of the cage around it', () => {
    const sheet = createSheet({ wide: 2, high: 2, step: 0.1 });

    const { points, holders, shares } = weaveCage(sheet, SPACING);

    for (let held = 0; held < shares.length; held += 4) {
      const share = shares.subarray(held, held + 4);
      expect(share.reduce((sum, each) => sum + each, 0)).toBeCloseTo(1);
      share.forEach((each, rank) => {
        if (each === 0) return;
        const away = distanceBetween(placeIn(sheet.points, held / 4), placeIn(points, holders[held + rank] ?? 0));
        expect(away).toBeLessThan(2 * SPACING);
      });
    }
  });

  it('links only what the cloth links: two sleeves side by side do not hold each other', () => {
    const left = createSheet({ wide: 1, high: 2, step: 0.1 });
    const right = createSheet({ wide: 1, high: 2, step: 0.1, at: 1.1 });
    const garment = {
      points: Float32Array.of(...left.points, ...right.points),
      triangles: [...left.triangles, ...right.triangles.map((point) => point + left.points.length / 3)],
    };

    const { points, links } = weaveCage(garment, SPACING);

    const isLeft = (point: number) => (points[3 * point] ?? 0) < 1.05;
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter(({ from, to }) => isLeft(from) !== isLeft(to))).toEqual([]);
  });

  it('is sewn where two points of the garment are at the same place, as on both sides of a seam', () => {
    const left = createSheet({ wide: 1, high: 1, step: 0.1 });
    const right = createSheet({ wide: 1, high: 1, step: 0.1, at: 1 });
    const garment = {
      points: Float32Array.of(...left.points, ...right.points),
      triangles: [...left.triangles, ...right.triangles.map((point) => point + left.points.length / 3)],
    };

    const { points, links } = weaveCage(garment, SPACING);

    const isLeft = (point: number) => (points[3 * point] ?? 0) < 0.99;
    expect(links.some(({ from, to }) => isLeft(from) !== isLeft(to))).toBe(true);
  });

  it('takes along a pocket, which lies on the garment without touching it', () => {
    const trousers = createSheet({ wide: 3, high: 3, step: 0.1 });
    const pocket = createSheet({ wide: 0.4, high: 0.4, step: 0.1, at: 1, inFront: 0.04 });
    const garment = {
      points: Float32Array.of(...trousers.points, ...pocket.points),
      triangles: [...trousers.triangles, ...pocket.triangles.map((point) => point + trousers.points.length / 3)],
    };

    const { points } = weaveCage(garment, SPACING);

    expect(points.filter((_, at) => at % 3 === 2).every((inFront) => inFront === 0)).toBe(true);
  });
});
