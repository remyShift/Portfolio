import { describe, expect, it } from 'vitest';
import { createGive } from './give';
import { traceLine } from './line';
import { readStrokes } from './strokes';

const LINE = traceLine(readStrokes('-3,0 3,0'));
const MIDDLE = LINE.length / 2;
const IMAGE = 1 / 60;

type Give = ReturnType<typeof createGive>;

function wait(give: Give, seconds: number) {
  for (let elapsed = 0; elapsed < seconds; elapsed += IMAGE) give.advance(LINE, IMAGE);
}

describe('the line under a finger', () => {
  it('moves away from it, and stays where the finger is not', () => {
    const give = createGive();
    give.touch({ x: 0, y: 0.1 });

    wait(give, 1);

    const pushed = give.bend(LINE);
    expect(pushed[MIDDLE]!.y).toBeLessThan(-0.1);
    expect(pushed[0]!.y).toBeCloseTo(0, 3);
  });

  it('comes back once the finger is gone, then rests', () => {
    const give = createGive();
    give.touch({ x: 0, y: 0.1 });
    expect(give.isMoving()).toBe(true);
    wait(give, 1);

    give.touch(null);
    wait(give, 0.1);
    expect(give.isMoving()).toBe(true);
    wait(give, 3);

    expect(give.bend(LINE)).toEqual(LINE);
    expect(give.isMoving()).toBe(false);
  });

  it('rests under a finger that does not move, and moves again with it', () => {
    const give = createGive();
    give.touch({ x: 0, y: 0.1 });
    wait(give, 3);
    expect(give.isMoving()).toBe(false);
    expect(give.bend(LINE)[MIDDLE]!.y).toBeLessThan(-0.1);

    give.touch({ x: 1, y: 0.1 });
    expect(give.isMoving()).toBe(true);
  });
});
