import { describe, expect, it } from 'vitest';
import { readStrokes } from './strokes';

describe('reading a drawing', () => {
  it('finds the points of a stroke, one after the other', () => {
    expect(readStrokes('0,.5 -1,2')).toEqual([
      [
        { x: 0, y: 0.5 },
        { x: -1, y: 2 },
      ],
    ]);
  });

  it('lifts the pen at each slash', () => {
    const [bar, dot] = readStrokes('0,0 1,0 / 3,3 3,4');

    expect(bar).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ]);
    expect(dot).toEqual([
      { x: 3, y: 3 },
      { x: 3, y: 4 },
    ]);
  });
});
