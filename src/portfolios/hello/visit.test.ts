import { describe, expect, it, vi } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { spell } from './alphabet';
import { draw, type Drawn, STAIRS as CAREER, trace, traceAwake } from './drawings';
import { traceLine } from './line';
import { settle } from './settle';
import { createVisit } from './visit';

const SCREEN = { width: 11.4, height: 6.4 };
const wordOf = (word: string) => settle(traceLine(spell(word)), 'word', SCREEN);
const drawingOf = (drawn: Drawn) => settle(trace(draw(drawn)), 'drawing', SCREEN);
const SALUT = wordOf('salut');
const STAIRS = PROJECTS_FROM_THE_LATEST.length + 1;
const GOODBYE = STAIRS + 1;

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
    expect(visit.isMoving()).toBe(true);

    visit.goTo(1);
    expect(visit.isMoving()).toBe(false);
    visit.goTo(GOODBYE);
    expect(visit.isMoving()).toBe(true);

    visit.preferLessMotion(true);
    expect(visit.isMoving()).toBe(false);
  });

  it('puts a ball on the stairs, on the tread of the step that is read', () => {
    const visit = createVisit('fr');
    expect(visit.ball(SCREEN)).toBeUndefined();

    visit.goTo(STAIRS);
    const line = visit.line(SCREEN);
    const first = visit.ball(SCREEN)!;
    expect(first.x).toBeGreaterThan(line[0]!.x);
    expect(first.y - first.radius).toBeGreaterThan(line[0]!.y);

    visit.climbTo(1);
    expect(visit.isMoving()).toBe(true);
    visit.advance(2);
    expect(visit.isMoving()).toBe(false);
    expect(visit.ball(SCREEN)!.x).toBeGreaterThan(first.x);
    expect(visit.ball(SCREEN)!.y).toBeGreaterThan(first.y);
  });

  it('wakes Volvic under the stairs at the last step, and lets him sleep again below', () => {
    const visit = createVisit('fr');
    const awake = settle(traceAwake(), 'drawing', SCREEN);
    visit.goTo(STAIRS);

    visit.climbTo(CAREER.treads.length - 1);
    visit.advance(3);
    expect(visit.line(SCREEN)).toEqual(awake);
    expect(visit.isMoving()).toBe(false);

    visit.climbTo(0);
    visit.advance(3);
    expect(visit.line(SCREEN)).toEqual(drawingOf('career'));
  });

  it('only moves the face of Volvic when he wakes, not the stairs nor the rest of him', () => {
    const visit = createVisit('fr');
    visit.goTo(STAIRS);
    const asleep = visit.line(SCREEN);

    visit.climbTo(CAREER.treads.length - 1);
    visit.advance(0.35);

    const moves = visit.line(SCREEN).map(({ x, y }, index) => Math.hypot(x - asleep[index]!.x, y - asleep[index]!.y));
    expect(Math.max(...moves)).toBeGreaterThan(0.01);
    expect(Math.max(...moves)).toBeLessThan(0.4);
    expect(moves.slice(0, asleep.length / 2).every((move) => move < 0.001)).toBe(true);
  });

  it('wakes Volvic at once for who prefers less motion', () => {
    const visit = createVisit('fr');
    visit.preferLessMotion(true);
    visit.goTo(STAIRS);

    visit.climbTo(CAREER.treads.length - 1);

    expect(visit.line(SCREEN)).toEqual(settle(traceAwake(), 'drawing', SCREEN));
    expect(visit.isMoving()).toBe(false);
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

  it('puts the ball at once on another tread for who prefers less motion', () => {
    const visit = createVisit('fr');
    visit.goTo(STAIRS);
    visit.climbTo(2);
    visit.advance(3);
    const third = visit.ball(SCREEN);

    const calm = createVisit('fr');
    calm.preferLessMotion(true);
    calm.goTo(STAIRS);
    calm.climbTo(2);

    expect(calm.ball(SCREEN)).toEqual(third);
    expect(calm.isMoving()).toBe(false);
  });

  it('says which word is written, in which language', () => {
    const visit = createVisit('fr');
    expect(visit.greeting.get()).toMatchObject({ language: 'fr', word: 'salut' });

    visit.advance(5);
    expect(visit.greeting.get()).toMatchObject({ language: 'en', word: 'hello' });

    visit.preferLessMotion(true);
    expect(visit.greeting.get()).toMatchObject({ language: 'fr' });
  });

  it('lands the ball that is already jumping when the visitor asks for less motion', () => {
    const visit = createVisit('fr');
    visit.goTo(STAIRS);
    visit.climbTo(2);

    visit.preferLessMotion(true);

    expect(visit.isMoving()).toBe(false);
  });
});
