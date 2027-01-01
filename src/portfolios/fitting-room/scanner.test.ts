import { describe, expect, it } from 'vitest';
import { scanAt, scanWith } from './scanner';
import { type Stop, STOPS } from './stops';

describe('the scanner', () => {
  it.each(STOPS)('is off at a stop, where the avatar wears its outfit: %s', (stop) => {
    expect(scanAt(STOPS.indexOf(stop))).toEqual({ phase: 'off', worn: stop });
  });

  it('is halfway down the avatar halfway between two stops', () => {
    const place = STOPS.indexOf('kasten') + 0.5;

    expect(scanAt(place)).toEqual({ phase: 'scanning', worn: 'kasten', next: 'e-commerce', progress: 0.5 });
  });

  it.each([
    ['just after a stop', 0.2, 'kasten'],
    ['just before the next one', 0.8, 'e-commerce'],
  ])('is off %s, to let the outfit be looked at', (_, way, worn) => {
    expect(scanAt(STOPS.indexOf('kasten') + way)).toEqual({ phase: 'off', worn });
  });

  it.each([
    ['before the first stop', -0.4, 'name'],
    ['after the last one', STOPS.length + 0.5, 'contact'],
  ])('is off %s, where a page can bounce', (_, place, worn) => {
    expect(scanAt(place)).toEqual({ phase: 'off', worn });
  });
});

describe('the scanner, while the outfits are on their way', () => {
  const onTheRack =
    (...stops: Stop[]) =>
    (stop: Stop) =>
      stops.includes(stop);
  const towardsTheShop = scanAt(STOPS.indexOf('kasten') + 0.5);

  it('goes down for an outfit that is there', () => {
    expect(scanWith(towardsTheShop, { isHere: onTheRack('kasten', 'e-commerce'), dressedFor: 'kasten' })).toEqual(
      towardsTheShop,
    );
  });

  it('waits for the next outfit, and the avatar keeps the one it has', () => {
    expect(scanWith(towardsTheShop, { isHere: onTheRack('kasten'), dressedFor: 'kasten' })).toEqual({
      phase: 'off',
      worn: 'kasten',
    });
  });

  it('never undresses the avatar at a stop whose outfit is missing', () => {
    expect(scanWith(scanAt(STOPS.indexOf('career')), { isHere: onTheRack('name'), dressedFor: 'name' })).toEqual({
      phase: 'off',
      worn: 'name',
    });
  });

  it('changes the outfit that the avatar kept for the next one', () => {
    expect(scanWith(towardsTheShop, { isHere: onTheRack('name', 'e-commerce'), dressedFor: 'name' })).toEqual({
      ...towardsTheShop,
      worn: 'name',
    });
  });

  it('has nothing to do when the avatar already wears the next one', () => {
    expect(scanWith(towardsTheShop, { isHere: onTheRack('e-commerce'), dressedFor: 'e-commerce' })).toEqual({
      phase: 'off',
      worn: 'e-commerce',
    });
  });
});
