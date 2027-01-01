import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createHem } from './hems';

const DOWNWARDS = new Vector3(0, -1, 0);
const FORWARDS = new Vector3(0, 0, 1);
const FRAME = 1 / 60;
const HELD = { gravity: 1, limb: DOWNWARDS };

/** A hem after some images, and how far it is from where the limb holds it. */
function setUp() {
  const hem = createHem({ slack: 0.1 });
  const follow = (seconds: number, placeAt: (time: number) => Vector3, { gravity, limb } = HELD) => {
    let offset = new Vector3();
    for (let time = 0; time <= seconds; time += FRAME) offset = hem.follow({ at: placeAt(time), limb, gravity }, FRAME);
    return offset.clone();
  };
  return { hem, follow };
}

const still = () => new Vector3();
const toTheRight = (time: number) => new Vector3(time, 0, 0);

describe('a hem', () => {
  it('hangs where it is when nothing moves', () => {
    expect(setUp().follow(1, still).length()).toBeCloseTo(0);
  });

  it('trails behind the limb that moves', () => {
    const { x, y } = setUp().follow(0.3, toTheRight);

    expect(x).toBeLessThan(-0.01);
    expect(y).toBeCloseTo(0);
  });

  it('comes back once the limb has stopped', () => {
    const { follow } = setUp();

    follow(0.3, toTheRight);

    expect(follow(2, () => toTheRight(0.3)).length()).toBeCloseTo(0, 2);
  });

  it('falls towards the ground from a limb that is raised', () => {
    const { y, z } = setUp().follow(2, still, { limb: FORWARDS, gravity: 1 });

    expect(y).toBeLessThan(-0.03);
    expect(Math.abs(z)).toBeLessThan(0.1);
  });

  it('weighs nothing any more without gravity', () => {
    expect(setUp().follow(2, still, { limb: FORWARDS, gravity: 0 }).length()).toBeCloseTo(0, 2);
  });

  it('never goes further than its slack, however fast the limb goes', () => {
    expect(
      setUp()
        .follow(0.5, (time) => new Vector3(40 * time, 0, 0))
        .length(),
    ).toBeLessThanOrEqual(0.1001);
  });

  it('is at once where it ends when time stands still, for those who want less motion', () => {
    const { hem } = setUp();

    hem.follow({ at: new Vector3(), limb: DOWNWARDS, gravity: 1 }, 0);

    expect(hem.follow({ at: new Vector3(3, 0, 0), limb: DOWNWARDS, gravity: 1 }, 0).length()).toBeCloseTo(0);
  });
});
