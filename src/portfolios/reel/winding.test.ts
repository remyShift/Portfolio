import { describe, expect, it } from 'vitest';
import { CORE_RADIUS, FILM_THICKNESS, FLAT_REACH, FRAME_HEIGHT, windStrip } from './winding';

const FRAMES = 14;

describe('the path of the strip', () => {
  it('goes flat past the visitor, the frame in view in the middle', () => {
    const { pointAt } = windStrip(FRAMES, 5);

    expect(pointAt(5)).toEqual({ y: 0, z: 0 });
    // The older frames come from below.
    expect(pointAt(5.5)).toEqual({ y: -FRAME_HEIGHT / 2, z: 0 });
    expect(pointAt(4.5)).toEqual({ y: FRAME_HEIGHT / 2, z: 0 });
  });

  it('fills one reel with what leaves the other', () => {
    const areasAt = (place: number) => {
      const { lower, upper } = windStrip(FRAMES, place);
      return [lower, upper].map(({ radius }) => Math.PI * radius ** 2);
    };
    const [lowerBefore = 0, upperBefore = 0] = areasAt(5);
    const [lowerAfter = 0, upperAfter = 0] = areasAt(8);

    // Seen from the side, three frames of film cover their length times their thickness.
    const threeFrames = 3 * FRAME_HEIGHT * FILM_THICKNESS;
    expect(lowerBefore - lowerAfter).toBeCloseTo(threeFrames);
    expect(upperAfter - upperBefore).toBeCloseTo(threeFrames);
  });

  it('leaves a reel bare once all its film is on the other', () => {
    expect(windStrip(FRAMES, 0).upper.radius).toBe(CORE_RADIUS);
    expect(windStrip(FRAMES, FRAMES - 1).lower.radius).toBe(CORE_RADIUS);
  });

  it('winds what is below around the lower reel, from its edge down to its core', () => {
    const { lower, pointAt } = windStrip(FRAMES, 5);
    const fromTheCentre = ({ y, z }: { y: number; z: number }) => Math.hypot(y - lower.y, z - lower.z);

    const edge = pointAt(5 + FLAT_REACH / FRAME_HEIGHT);
    const end = pointAt(FRAMES - 0.5);

    expect(fromTheCentre(edge)).toBeCloseTo(lower.radius);
    expect(fromTheCentre(end)).toBeCloseTo(CORE_RADIUS);
  });

  it('never stretches nor tears, from one end to the other', () => {
    const { pointAt } = windStrip(FRAMES, 6.3);
    const step = 0.01;
    const places = Array.from({ length: FRAMES / step }, (_, index) => index * step - 0.5);

    for (const place of places) {
      const [here, next] = [pointAt(place), pointAt(place + step)];
      expect(Math.hypot(next.y - here.y, next.z - here.z)).toBeCloseTo(step * FRAME_HEIGHT, 3);
    }
  });

  it('winds what is above around the upper reel, on its way up', () => {
    const { upper, pointAt } = windStrip(FRAMES, 8);

    const justWound = pointAt(8 - FLAT_REACH / FRAME_HEIGHT - 0.05);
    const end = pointAt(-0.5);

    expect(justWound.y).toBeGreaterThan(upper.y);
    expect(justWound.z).toBeLessThan(0);
    expect(Math.hypot(end.y - upper.y, end.z - upper.z)).toBeCloseTo(CORE_RADIUS);
  });

  it('turns each reel with its film, which never slides on the core', () => {
    const ends = [FRAMES - 0.5, -0.5];
    const heldAt = (place: number) => {
      const { lower, upper, pointAt } = windStrip(FRAMES, place);
      return [lower, upper].flatMap((roll, index) => {
        const { y, z } = pointAt(ends[index]!);
        const angle = Math.atan2(z - roll.z, y - roll.y) - roll.turn;
        return [Math.cos(angle), Math.sin(angle)];
      });
    };

    const held = heldAt(5);

    for (const place of [5.1, 6.4, 9])
      for (const [index, value] of heldAt(place).entries()) expect(value).toBeCloseTo(held[index]!);
  });
});
