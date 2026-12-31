import { describe, expect, it } from 'vitest';
import { type Running, runningAfter } from './running';

const IMAGE = 1 / 60;
const AT_REST: Running = { place: 2, speed: 0 };

function runFor(seconds: number, start: Running, target: number): Running {
  let running = start;
  for (let elapsed = 0; elapsed < seconds; elapsed += IMAGE)
    running = runningAfter(running, IMAGE, { target, prefersLessMotion: false });
  return running;
}

describe('the film as it runs', () => {
  it('catches up with the page, then rests there', () => {
    expect(runFor(0.1, AT_REST, 4).place).toBeGreaterThan(2);
    expect(runFor(0.1, AT_REST, 4).place).toBeLessThan(4);
    expect(runFor(4, AT_REST, 4)).toEqual({ place: 4, speed: 0 });
  });

  it('goes fast the way the page goes, never past its limit', () => {
    expect(runFor(0.2, AT_REST, 8).speed).toBeGreaterThan(0.2);
    expect(runFor(0.2, AT_REST, -40).speed).toBeLessThan(-0.2);
    expect(runFor(0.5, AT_REST, 1000).speed).toBeLessThanOrEqual(1);
  });

  it('is where the page is at once, and stays straight, for who prefers less motion', () => {
    expect(runningAfter(AT_REST, IMAGE, { target: 7, prefersLessMotion: true })).toEqual({ place: 7, speed: 0 });
  });
});
