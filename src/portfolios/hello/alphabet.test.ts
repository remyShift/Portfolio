import { describe, expect, it } from 'vitest';
import { spell } from './alphabet';

describe('writing a word by hand', () => {
  it('joins the letters without lifting the pen', () => {
    expect(spell('hello')).toHaveLength(1);
  });

  it('puts each letter after the one before', () => {
    const [once] = spell('l');
    const [twice] = spell('ll');

    expect(twice!.at(-1)!.x - once!.at(-1)!.x).toBeCloseTo(0.66);
  });

  it('crosses the t once the word is written, wherever it is', () => {
    const [word, bar] = spell('ut');

    expect(word!.at(-1)!.x).toBeGreaterThan(2);
    expect(bar!.every((point) => point.x > 1.4 && point.y > 1)).toBe(true);
  });

  it('leans to the right, as a hand does', () => {
    const [word] = spell('l');

    const top = word!.reduce((highest, point) => (point.y > highest.y ? point : highest));
    const upright = 0.45;
    expect(top.x).toBeGreaterThan(upright + 0.2);
    expect(word![0]!.x).toBeLessThan(0.05);
  });

  it('goes straight up from the end of an o, which stands high, to the letter after', () => {
    const [once] = spell('o');
    const [word] = spell('ol');

    const afterTheO = word!.slice(once!.length - 1).map((point) => point.y);
    const climb = afterTheO.slice(0, afterTheO.indexOf(Math.max(...afterTheO)) + 1);
    expect(climb).toEqual(climb.toSorted((one, other) => one - other));
  });
});
