import { describe, expect, it, vi } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { spell } from './alphabet';
import { draw, type Drawn } from './drawings';
import { traceLine } from './line';
import { settle } from './settle';
import { createVisit } from './visit';

const SCREEN = { width: 11.4, height: 6.4 };
const wordOf = (word: string) => settle(traceLine(spell(word)), 'word', SCREEN);
const drawingOf = (drawn: Drawn) => settle(traceLine(draw(drawn)), 'drawing', SCREEN);
const SALUT = wordOf('salut');
const GOODBYE = PROJECTS_FROM_THE_LATEST.length + 2;

describe('the line that follows the visit', () => {
  it('writes the greeting in the language of the visitor, from an empty page', () => {
    const visit = createVisit('fr');
    expect(visit.line(SCREEN).every(({ ink }) => ink === 0)).toBe(true);

    visit.advance(2.2);

    expect(visit.line(SCREEN)).toEqual(SALUT);
  });

  it('becomes the drawing of each project, then the stairs of the career', () => {
    const visit = createVisit('fr');

    [...PROJECTS_FROM_THE_LATEST, 'career' as const].forEach((drawn, index) => {
      visit.goTo(index + 1);
      expect(visit.line(SCREEN), drawn).toEqual(drawingOf(drawn));
    });
  });

  it('arrives at the goodbye with a word already whole, then erases it and writes the next one', () => {
    const visit = createVisit('fr');

    visit.goTo(GOODBYE);
    expect(visit.line(SCREEN)).toEqual(SALUT);

    visit.advance(2.4);
    expect(visit.line(SCREEN).every(({ ink }) => ink === 0)).toBe(true);
    visit.advance(2.4);
    expect(visit.line(SCREEN)).toEqual(wordOf('ciao'));
  });

  it('keeps the word as it is while the line is on its way to a drawing, and goes on writing once back', () => {
    const visit = createVisit('fr');
    visit.advance(1);
    const half = visit.line(SCREEN);

    visit.goTo(0.5);
    visit.advance(3);
    visit.goTo(0);
    expect(visit.line(SCREEN)).toEqual(half);

    visit.advance(1.2);
    expect(visit.line(SCREEN)).toEqual(SALUT);
  });

  it('leaves once the next section shows well, and has arrived before it fills the screen', () => {
    const visit = createVisit('fr');
    const [first, second] = PROJECTS_FROM_THE_LATEST.map(drawingOf);

    visit.goTo(1.15);
    expect(visit.line(SCREEN)).toEqual(first);
    visit.goTo(1.85);
    expect(visit.line(SCREEN)).toEqual(second);
  });

  it('jumps from a drawing to the next for who prefers less motion, and keeps the greeting whole', () => {
    const visit = createVisit('fr');
    visit.preferLessMotion(true);
    expect(visit.line(SCREEN)).toEqual(SALUT);

    visit.goTo(0.45);
    expect(visit.line(SCREEN)).toEqual(SALUT);
    visit.goTo(0.55);
    expect(visit.line(SCREEN)).toEqual(drawingOf(PROJECTS_FROM_THE_LATEST[0]!));
  });

  it('moves by itself only while a word is written, and never for who prefers less motion', () => {
    const visit = createVisit('fr');
    expect(visit.isWriting()).toBe(true);

    visit.goTo(1);
    expect(visit.isWriting()).toBe(false);
    visit.goTo(GOODBYE);
    expect(visit.isWriting()).toBe(true);

    visit.preferLessMotion(true);
    expect(visit.isWriting()).toBe(false);
  });

  it('tells each time the page moves, or the visitor prefers another motion', () => {
    const visit = createVisit('fr');
    const told = vi.fn();
    const stop = visit.onChange(told);

    visit.goTo(1);
    visit.preferLessMotion(true);
    expect(told).toHaveBeenCalledTimes(2);

    stop();
    visit.goTo(2);
    expect(told).toHaveBeenCalledTimes(2);
  });
});
