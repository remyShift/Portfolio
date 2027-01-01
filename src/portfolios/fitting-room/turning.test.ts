import { describe, expect, it } from 'vitest';
import { turnedAfter } from './turning';

const ONE_IMAGE = 1 / 60;
const AT_A_STOP = 1;

/** How far the projects have turned once the visitor has spent some seconds there. */
function turnedFrom(turned: number, place: number, seconds: number) {
  let now = turned;
  for (let image = 0; image < seconds / ONE_IMAGE; image++) now = turnedAfter(now, place, ONE_IMAGE);
  return now;
}

describe('the turn of the projects around the avatar', () => {
  it('never stops while the visitor reads', () => {
    const [soon, later] = [1, 2].map((seconds) => turnedFrom(0, AT_A_STOP, seconds));

    expect(soon).toBeGreaterThan(0);
    expect(later! - soon!).toBeCloseTo(soon!, 3);
  });

  it('is complete by the next stop, so that its project comes beside the avatar', () => {
    const turned = turnedFrom(1 / 3, AT_A_STOP + 0.5, 1);

    const leftOver = Math.abs(turned - Math.round(turned));
    expect(leftOver).toBeLessThan(0.03);
  });
});
