import { describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { driftAt } from './drift';
import { AT_REST } from '../tour';

const at = (place: number, floating = 0, adrift = 0) => driftAt({ ...AT_REST, place, floating, adrift });
const SECONDS = Array.from({ length: 60 }, (_, second) => second);

describe('how the avatar floats', () => {
  it('is the same at every stop: only his clothes change', () => {
    for (const place of STOPS.keys()) expect(at(place)).toEqual(at(0));
  });

  it('turns a little to each side, and never away from the visitor', () => {
    const turns = SECONDS.map((second) => at(0, second).turn);

    expect(Math.max(...turns) - Math.min(...turns)).toBeGreaterThan(0.2);
    expect(Math.max(...turns.map(Math.abs))).toBeLessThan(0.5);
  });

  it('turns over without gravity, all of him at once', () => {
    const furthest = Math.max(...SECONDS.map((second) => Math.abs(at(0, second, 1).lean)));

    expect(furthest).toBeGreaterThan(0.7);
    expect(Math.max(...SECONDS.map((second) => Math.abs(at(0, second).lean)))).toBeLessThan(0.15);
  });

  it('turns to the side where the visitor points, and lifts his chest when they point up', () => {
    const towards = (x: number, y: number) => driftAt({ ...AT_REST, gaze: { x, y } });

    expect(towards(1, 0).turn).toBeGreaterThan(at(0).turn + 0.2);
    expect(towards(-1, 0).turn).toBeLessThan(at(0).turn - 0.2);
    expect(towards(0, 1).tip).toBeLessThan(at(0).tip);
  });
});
