import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createHem } from './hems';

const NOWHERE = new Vector3();
const FRAME = 1 / 60;

/** A hem after some images, and how far it is from where the limb holds it. */
function setUp() {
  const hem = createHem();
  const follow = (seconds: number, placeAt: (time: number) => Vector3, pull = NOWHERE) => {
    let offset = new Vector3();
    for (let time = 0; time <= seconds; time += FRAME)
      offset = hem.follow({ at: placeAt(time), pull, slack: 0.1 }, FRAME);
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

  it('ends where it is pulled', () => {
    expect(setUp().follow(2, still, new Vector3(0, 0.06, 0)).y).toBeCloseTo(0.06, 2);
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

    hem.follow({ at: NOWHERE, pull: NOWHERE, slack: 0.1 }, 0);

    expect(hem.follow({ at: new Vector3(3, 0, 0), pull: NOWHERE, slack: 0.1 }, 0).length()).toBeCloseTo(0);
  });
});
