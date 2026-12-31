import { describe, expect, it } from 'vitest';
import { createClimb } from './climb';

const TREADS = [
  { x: 0, y: 0 },
  { x: 1, y: 0.5 },
  { x: 2, y: 1 },
];
const IMAGE = 1 / 60;

describe('the ball on the stairs', () => {
  it('waits on the first tread, then jumps to the one that is asked, and rests there', () => {
    const climb = createClimb(TREADS);
    expect(climb.place()).toEqual(TREADS[0]);
    expect(climb.isMoving()).toBe(false);

    climb.goTo(1);
    expect(climb.isMoving()).toBe(true);
    let highest = 0;
    for (let elapsed = 0; elapsed < 2; elapsed += IMAGE) {
      climb.advance(IMAGE);
      highest = Math.max(highest, climb.place().y);
    }

    expect(highest).toBeGreaterThan(0.6);
    expect(climb.place()).toEqual(TREADS[1]);
    expect(climb.isMoving()).toBe(false);
  });
});
