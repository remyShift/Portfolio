import { describe, expect, it } from 'vitest';
import { type Floor, FLOORS } from './floors';
import { holdOf, lookOn } from './looks';

const looksFrom = (first: Floor) => FLOORS.slice(FLOORS.indexOf(first)).map((floor) => lookOn(floor));

describe('lookOn', () => {
  it('sells frozen food at the first door, in a polo and without a cap', () => {
    expect(lookOn('maximo')).toMatchObject({ outfit: 'polo', head: 'bare', object: 'cooler' });
  });

  it('wears a cap from the next floor up', () => {
    expect(looksFrom('school-42').every(({ head }) => head === 'capped')).toBe(true);
  });

  it('keeps the orange sneakers once they are bought', () => {
    expect(lookOn('spash').shoes).toBe('plain');
    expect(looksFrom('kicksfolio').every(({ shoes }) => shoes === 'sneakers')).toBe(true);
  });

  it('carries something else on every floor that is drawn', () => {
    const looks = looksFrom('maximo');
    const drawn = looks.filter((look, number) => look !== looks[number - 1]);
    const objects = drawn.map(({ object }) => object);

    expect(new Set(objects).size).toBe(objects.length);
  });

  it('goes on with the look of the floor below, where nothing is drawn yet', () => {
    const floors = ['maximo', 'spash', 'bakery', 'florist', 'your-place'];

    expect(lookOn('bakery', floors)).toEqual(lookOn('spash'));
    expect(lookOn('florist', floors)).toEqual(lookOn('spash'));
  });

  it('holds the laptop at the last door the way the cooler was held at the first', () => {
    expect(lookOn('your-place').object).toBe('carried-laptop');
    expect(holdOf('carried-laptop')).toBe(holdOf('cooler'));
  });
});
