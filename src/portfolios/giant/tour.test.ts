import { describe, expect, it } from 'vitest';
import { createDescent } from './descent';
import { createTour } from './tour';

const DESCENT = createDescent(['one', 'two', 'three']);
const ONE_IMAGE = 1 / 60;
const LONG_ENOUGH = 5;

describe('the way down the giant', () => {
  it('glides to where the page is scrolled', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);

    tour.followScroll(1);
    tour.advance(ONE_IMAGE);
    const { place } = tour.moment();

    expect(place).toBeGreaterThan(0);
    expect(place).toBeLessThan(1);
    tour.advance(LONG_ENOUGH);
    expect(tour.moment().place).toBe(1);
  });

  it('makes what hangs swing when the page goes by, then lets it come to rest', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    expect(tour.moment().swing).toBe(0);

    tour.followScroll(1);
    for (let image = 0; image < 10; image++) tour.advance(ONE_IMAGE);
    expect(Math.abs(tour.moment().swing)).toBeGreaterThan(0.02);

    for (let image = 0; image < 60 * LONG_ENOUGH; image++) tour.advance(ONE_IMAGE);
    expect(Math.abs(tour.moment().swing)).toBeLessThan(0.001);
  });

  // Why: some browsers round the clock so much that two images come at the same time.
  it('goes on as before after an image that comes at the same time as the last one', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    tour.followScroll(1);

    tour.advance(0);
    tour.advance(ONE_IMAGE);

    expect(tour.moment().swing).toBeGreaterThan(0);
  });

  it('lets who flies around him come little by little, once he is there', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    expect(tour.moment().arrived).toBe(0);

    tour.advance(0.5);
    expect(tour.moment().arrived).toBeGreaterThan(0);
    expect(tour.moment().arrived).toBeLessThan(1);

    tour.advance(LONG_ENOUGH);
    expect(tour.moment().arrived).toBe(1);
  });

  it('goes from stop to stop at once, and holds still, for who prefers less motion', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    tour.preferLessMotion(true);

    tour.followScroll(0.9);
    tour.advance(ONE_IMAGE);

    expect(tour.moment()).toEqual({ place: 1, swing: 0, time: 0, arrived: 1 });
    expect(tour.isMoving()).toBe(false);
  });

  it('keeps who flies around him there when the visitor asks for motion again', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    tour.preferLessMotion(true);
    tour.advance(ONE_IMAGE);

    tour.preferLessMotion(false);
    tour.advance(ONE_IMAGE);

    expect(tour.moment().arrived).toBe(1);
  });

  it('stays at the collar until all he wears has come, then goes where the visitor scrolled', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    tour.holdAtCollar(true);
    tour.followScroll(0.9);
    tour.advance(LONG_ENOUGH);
    expect(tour.moment()).toMatchObject({ place: 0, arrived: 0 });

    tour.holdAtCollar(false);
    tour.advance(LONG_ENOUGH);
    expect(tour.moment().place).toBeGreaterThan(0.5);
    expect(tour.moment().arrived).toBe(1);
  });

  it('lifts what the visitor points at, and tells the scene', () => {
    const tour = createTour(DESCENT);
    let changes = 0;
    tour.onChange(() => changes++);

    tour.lift('talk');
    expect(tour.lifted()).toBe('talk');
    tour.lift(null);

    expect(tour.lifted()).toBeNull();
    expect(changes).toBe(2);
  });
});
