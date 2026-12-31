import { describe, expect, it } from 'vitest';
import { spell } from './alphabet';
import { traceLine } from './line';
import { inflate, writingAfter } from './writing';

const SIX_WORDS = 6;
const MOVING = { prefersLessMotion: false };

describe('the word that is written then erased', () => {
  it('starts from an empty page, and is whole after two seconds', () => {
    expect(writingAfter(0, SIX_WORDS, MOVING)).toEqual({ word: 0, written: 0, erased: 0 });
    expect(writingAfter(2.2, SIX_WORDS, MOVING)).toEqual({ word: 0, written: 1, erased: 0 });
  });

  it('can be read for more than a second, then is erased', () => {
    expect(writingAfter(3.3, SIX_WORDS, MOVING)).toMatchObject({ written: 1, erased: 0 });
    expect(writingAfter(4, SIX_WORDS, MOVING).erased).toBeGreaterThan(0);
    expect(writingAfter(4.6, SIX_WORDS, MOVING)).toMatchObject({ written: 1, erased: 1 });
  });

  it('leaves its place to the next one, and the first comes back after the last', () => {
    const wordsSeen = Array.from({ length: 8 }, (_, turn) => writingAfter(turn * 4.75 + 1, SIX_WORDS, MOVING).word);

    expect(wordsSeen).toEqual([0, 1, 2, 3, 4, 5, 0, 1]);
    expect(writingAfter(4.75 * 6 + 1, SIX_WORDS, MOVING)).toMatchObject({ erased: 0 });
  });

  it('stays whole, in the language of the visitor, for who prefers less motion', () => {
    const standing = { word: 0, written: 1, erased: 0 };

    expect(writingAfter(0, SIX_WORDS, { prefersLessMotion: true })).toEqual(standing);
    expect(writingAfter(60, SIX_WORDS, { prefersLessMotion: true })).toEqual(standing);
  });
});

describe('the ink of the word', () => {
  const SALUT = traceLine(spell('salut'));

  it('is missing where the pen has not been yet, and swells behind it', () => {
    const line = inflate(traceLine(spell('hello')), { word: 0, written: 0.5, erased: 0 });

    const ink = line.map((bead) => bead.ink);
    expect(ink[0]).toBe(1);
    expect(ink.at(-1)).toBe(0);
    expect(ink).toEqual(ink.toSorted((one, other) => other - one));
    expect(ink.filter((amount) => amount > 0 && amount < 1).length).toBeGreaterThan(20);
  });

  it('leaves from the beginning of the word when it is erased', () => {
    const line = inflate(SALUT, { word: 0, written: 1, erased: 0.5 });

    expect(line[0]!.ink).toBe(0);
    expect(line.at(-1)!.ink).toBe(1);
  });

  it('is all there while the word is read, and gone once it is erased', () => {
    const inks = (erased: number) => inflate(SALUT, { word: 0, written: 1, erased }).map((bead) => bead.ink);

    expect(inks(0)).toEqual(SALUT.map((bead) => bead.ink));
    expect(Math.max(...inks(1))).toBe(0);
  });
});
