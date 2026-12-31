import { describe, expect, it } from 'vitest';
import { scanAt } from './scanner';
import { STOPS } from './stops';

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
