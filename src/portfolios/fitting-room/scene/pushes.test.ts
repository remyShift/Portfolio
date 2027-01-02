import { describe, expect, it } from 'vitest';
import { type Push } from '../cloth/cloth';
import { AT_REST, type Moment } from '../tour';
import { createPushes } from './pushes';

const IMAGE = 1 / 60;

/** What pushes the clothes at the last of a few images, as something changes by second. */
function pushAs(change: (second: number) => Partial<Moment>): Push {
  const pushes = createPushes();
  const all = Array.from({ length: 30 }, (_, image) =>
    pushes.pushAt({ ...AT_REST, floating: image * IMAGE, ...change(image * IMAGE) }),
  );
  return all.at(-1)!.push;
}

const still = () => pushAs(() => ({}));

describe('what pushes the clothes', () => {
  it('is almost nothing while the avatar stands: they fell in that pose', () => {
    const { weight, wind } = still();

    expect(Math.hypot(...weight)).toBeLessThan(3);
    expect(Math.hypot(...wind)).toBeLessThan(2);
  });

  it('is their weight that goes once there is no gravity', () => {
    const { weight } = pushAs(() => ({ adrift: 1 }));

    expect(weight[1]).toBeGreaterThan(5);
    expect(weight[0]).toBeCloseTo(0, 5);
  });

  it('is the air that comes up as the page goes down, and down as it goes up', () => {
    const down = pushAs((second) => ({ place: 2 * second }));
    const up = pushAs((second) => ({ place: 6 - 2 * second }));

    expect(down.wind[1]).toBeGreaterThan(still().wind[1] + 1);
    expect(up.wind[1]).toBeLessThan(still().wind[1] - 1);
  });

  it('is never a storm, however fast the page goes', () => {
    const { wind } = pushAs((second) => ({ place: 100 * second }));

    expect(wind[1]).toBeLessThan(10);
  });

  it('is the turn of the avatar when it looks at what the visitor points at', () => {
    const { spin } = pushAs((second) => ({ gaze: { ...AT_REST.gaze, x: second } }));

    expect(spin[1]).toBeGreaterThan(still().spin[1] + 0.2);
  });
});
