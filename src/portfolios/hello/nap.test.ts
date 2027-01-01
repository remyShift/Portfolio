import { describe, expect, it } from 'vitest';
import { createNap } from './nap';

describe('the nap of Volvic', () => {
  it('ends little by little once he is woken, and starts again when he is left alone', () => {
    const nap = createNap();
    expect(nap.awake()).toBe(0);
    expect(nap.isMoving()).toBe(false);

    nap.wake(true);
    nap.advance(0.1);
    expect(nap.awake()).toBeGreaterThan(0);
    expect(nap.awake()).toBeLessThan(1);
    expect(nap.isMoving()).toBe(true);

    nap.advance(2);
    expect(nap.awake()).toBe(1);
    expect(nap.isMoving()).toBe(false);

    nap.wake(false);
    nap.advance(2);
    expect(nap.awake()).toBe(0);
  });
});
