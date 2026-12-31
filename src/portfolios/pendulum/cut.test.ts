import { describe, expect, it } from 'vitest';
import { cutAt, type Point } from './cut';

/** Whether a side of the rope covers this point: a ray from it to the right crosses its outline an odd number of times. */
function covers(outline: Point[], { x, y }: Point): boolean {
  const crossings = outline.filter((start, index) => {
    const end = outline[(index + 1) % outline.length] ?? start;
    if (start.y > y === end.y > y) return false;
    return x < start.x + ((y - start.y) / (end.y - start.y)) * (end.x - start.x);
  });
  return crossings.length % 2 === 1;
}

// The rope hangs from the middle of the top. In parts of the longest side of the screen.
const LOW_LEFT = { x: -0.45, y: 0.55 };
const LOW_RIGHT = { x: 0.45, y: 0.55 };
const HIGH_LEFT = { x: -0.45, y: 0.01 };
const HIGH_RIGHT = { x: 0.45, y: 0.01 };
const CORNERS = [LOW_LEFT, LOW_RIGHT, HIGH_LEFT, HIGH_RIGHT];

describe('the two sides of the rope', () => {
  it('share the screen when the rope hangs straight', () => {
    const { left, right } = cutAt(0);

    expect(CORNERS.map((corner) => covers(left, corner))).toEqual([true, false, true, false]);
    expect(CORNERS.map((corner) => covers(right, corner))).toEqual([false, true, false, true]);
  });

  it.each([
    { edge: 'left', angle: Math.PI / 2, isOnTheLeft: false },
    { edge: 'right', angle: -Math.PI / 2, isOnTheLeft: true },
  ])('leave the whole screen to one of them when the rope is flat on the $edge', ({ angle, isOnTheLeft }) => {
    const { left, right } = cutAt(angle);

    for (const corner of CORNERS) {
      expect(covers(left, corner)).toBe(isOnTheLeft);
      expect(covers(right, corner)).toBe(!isOnTheLeft);
    }
  });

  it.each([-1.4, -0.6, 0.3, 1.1])('never leave a hole between them nor cover each other, at %d', (angle) => {
    const { left, right } = cutAt(angle);

    const points = [-0.4, -0.2, 0.1, 0.35].flatMap((x) => [0.03, 0.2, 0.5, 0.9].map((y) => ({ x, y })));
    for (const point of points) expect(covers(left, point)).toBe(!covers(right, point));
  });
});
