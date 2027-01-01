import { describe, expect, it } from 'vitest';
import { AT_REST, type Moment } from '../tour';
import { createSway, type Pull } from './sway';

const IMAGE = 1 / 60;

/** How the clothes are pulled at each image of some seconds, as the visit goes by. */
function pullsOver(seconds: number, momentAt: (floating: number) => Partial<Moment> = () => ({})) {
  const sway = createSway();
  return Array.from({ length: seconds / IMAGE }, (_, image) => {
    const floating = image * IMAGE;
    return sway.pullAt({ ...AT_REST, floating, ...momentAt(floating) });
  });
}

const strengthOf = ({ left, up, front }: Pull) => Math.hypot(left, up, front);
const highest = (pulls: { top: Pull }[]) => Math.max(...pulls.map(({ top }) => top.up));

describe('what pulls the clothes', () => {
  it('is nothing for a visitor who asked for less motion: nothing floats', () => {
    const { top, trousers } = createSway().pullAt(AT_REST);

    expect([top, trousers].map(strengthOf)).toEqual([0, 0]);
  });

  it('never stops while the avatar floats, and never pulls more than the cloth can give', () => {
    const pulls = pullsOver(20).map(({ top }) => top);

    for (let second = 2; second < 20; second += 2) {
      const during = pulls.slice(second / IMAGE, (second + 2) / IMAGE).map(({ left }) => left);
      expect(Math.max(...during) - Math.min(...during)).toBeGreaterThan(0.3);
    }
    expect(Math.max(...pulls.map(strengthOf))).toBeLessThan(2.5);
  });

  it('takes the sleeves and the trousers each at its own time', () => {
    const apart = pullsOver(10).map(({ top, trousers }) => Math.abs(top.left - trousers.left));

    expect(Math.max(...apart)).toBeGreaterThan(0.4);
  });

  it('lifts them as the page goes down, as if he fell', () => {
    const falling = pullsOver(3, (floating) => ({ place: Math.min(Math.max(floating - 1, 0) * 2, 1) }));

    expect(highest(falling)).toBeGreaterThan(highest(pullsOver(3)) + 0.5);
  });

  it('lets them rise without gravity', () => {
    const weightless = pullsOver(10, () => ({ adrift: 1 })).slice(-60);

    expect(Math.min(...weightless.map(({ trousers }) => trousers.up))).toBeGreaterThan(0.5);
  });

  it('stays bounded through a jump to the last stop', () => {
    const pulls = pullsOver(4, (floating) => ({ place: floating > 1 ? 7 : 0 }));

    expect(Math.max(...pulls.map(({ trousers }) => strengthOf(trousers)))).toBeLessThan(3);
  });
});
