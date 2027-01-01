import { describe, expect, it } from 'vitest';
import { openingAt, tagAt } from './jacket';

describe('the zip of the jacket', () => {
  it('is shut at the collar, and open once the first project is there', () => {
    expect(openingAt(0)).toBe(0);
    expect(openingAt(1)).toBe(1);
    expect(openingAt(4)).toBe(1);
  });
});

describe('a tag of the lining', () => {
  it('hangs in front of the visitor at its own stop, and nowhere near the others', () => {
    expect(tagAt(1, 2)).toEqual({ isShown: true, above: 0, below: 0 });
    expect(tagAt(1, 1).isShown).toBe(false);
    expect(tagAt(1, 3).isShown).toBe(false);
  });

  it('stays in the jacket when it is the last one, while the page goes on to the jeans', () => {
    expect(tagAt(4, 5.9, { isLast: true })).toEqual({ isShown: true, above: 0, below: 0 });
  });
});
