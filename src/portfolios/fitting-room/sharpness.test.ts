import { describe, expect, it } from 'vitest';
import { createSharpness } from './sharpness';

const FLUID = 1 / 60;
const SLOW = 1 / 28;

const always = () => true;

/** What a screen whose pixels are three times as fine gets, after some seconds. */
function after(seconds: number, frame: number, sharpness = createSharpness(3, always)) {
  for (let time = 0; time < seconds; time += frame) sharpness.follow(frame);
  return sharpness;
}

describe('how sharp the room is drawn', () => {
  it('is twice the size of the page at most, even on a finer screen', () => {
    expect(createSharpness(3, always).ratio()).toBe(2);
    expect(createSharpness(1, always).ratio()).toBe(1);
  });

  it('stays as it is while the scene is fluid', () => {
    expect(after(20, FLUID).ratio()).toBe(2);
  });

  it('goes down when the phone cannot follow, to give the movement back', () => {
    expect(after(3, SLOW).ratio()).toBe(1.5);
  });

  it('never goes so low that the clothes blur', () => {
    expect(after(60, SLOW).ratio()).toBe(1.5);
  });

  it('forgives one late image, as when an outfit comes in', () => {
    const sharpness = after(1, FLUID);

    sharpness.follow(0.4);

    expect(after(5, FLUID, sharpness).ratio()).toBe(2);
  });

  it('does not count the time spent without drawing', () => {
    const sharpness = createSharpness(3, always);

    for (let image = 0; image < 100; image += 1) sharpness.follow(5);

    expect(sharpness.ratio()).toBe(2);
  });

  it('does not take the pauses of a still scene, drawn only when it changes, for slow images', () => {
    const betweenTwoNotchesOfTheWheel = 0.2;
    const stillScene = createSharpness(3, () => false);

    expect(after(60, betweenTwoNotchesOfTheWheel, stillScene).ratio()).toBe(2);
  });
});
