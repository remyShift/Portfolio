import { describe, expect, it } from 'vitest';
import { draw } from './drawings';
import { traceLine } from './line';
import { lineBetween } from './morph';

const BOOK = traceLine(draw('kasten'));
const GOBLIN = traceLine(draw('enigma'));

describe('the line that goes from a drawing to another', () => {
  it('leaves as the first and arrives as the second', () => {
    expect(lineBetween(BOOK, GOBLIN, 0)).toEqual(BOOK);
    expect(lineBetween(BOOK, GOBLIN, 1)).toEqual(GOBLIN);
  });

  it('is pulled by its beginning: the end is still in place when the beginning has arrived', () => {
    const line = lineBetween(BOOK, GOBLIN, 0.5);

    expect(line[0]).toEqual(GOBLIN[0]);
    expect(line.at(-1)).toEqual(BOOK.at(-1));
  });
});
