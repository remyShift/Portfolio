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

  describe('who flies around him', () => {
    const called = () => {
      const tour = createTour(DESCENT);
      tour.startAt(0);
      tour.callVisitors();
      return tour;
    };
    const goOn = (tour: ReturnType<typeof createTour>, seconds: number, image = ONE_IMAGE) => {
      for (let past = 0; past < seconds; past += image) tour.advance(image);
    };

    it('comes little by little', () => {
      const tour = called();
      expect(tour.moment()).toMatchObject({ arrived: 0, flying: 0 });

      goOn(tour, 1);
      expect(tour.moment().arrived).toBeGreaterThan(0);
      expect(tour.moment().arrived).toBeLessThan(1);

      goOn(tour, LONG_ENOUGH);
      expect(tour.moment().arrived).toBe(1);
      expect(tour.moment().flying).toBeGreaterThan(LONG_ENOUGH / 2);
    });

    it('waits to be called, since what is still being prepared would make it jerk', () => {
      const tour = createTour(DESCENT);
      tour.startAt(0);

      goOn(tour, LONG_ENOUGH);
      expect(tour.moment().arrived).toBe(0);

      tour.callVisitors();
      goOn(tour, 1);
      expect(tour.moment().arrived).toBeGreaterThan(0);
    });

    it('lets the long images go by before it sets off', () => {
      const tour = called();

      for (let image = 0; image < 8; image++) {
        goOn(tour, 0.1);
        tour.advance(1 / 20);
      }

      expect(tour.moment().arrived).toBe(0);
    });

    it('comes while the visitor is held at the collar: it does not wait for what he wears further down', () => {
      const tour = called();
      tour.holdAtCollar(true);

      goOn(tour, 1);

      expect(tour.moment().arrived).toBeGreaterThan(0);
    });

    it('leaves the rest of him unprepared as it comes, which would make it jerk', () => {
      const tour = called();
      goOn(tour, 1);
      expect(tour.canPrepareTheRest()).toBe(false);

      goOn(tour, LONG_ENOUGH);
      expect(tour.canPrepareTheRest()).toBe(true);
    });

    it('has the rest of him prepared at once when the visitor scrolls, held at the collar or not', () => {
      const tour = called();
      tour.holdAtCollar(true);

      tour.followScroll(0.5);

      expect(tour.canPrepareTheRest()).toBe(true);
    });

    it('comes all the same on a phone that never gets faster', () => {
      const tour = called();

      goOn(tour, 2 * LONG_ENOUGH, 1 / 20);

      expect(tour.moment().arrived).toBe(1);
    });
  });

  it('goes from stop to stop at once, and holds still, for who prefers less motion', () => {
    const tour = createTour(DESCENT);
    tour.startAt(0);
    tour.preferLessMotion(true);

    tour.followScroll(0.9);
    tour.advance(ONE_IMAGE);

    expect(tour.moment()).toEqual({ place: 1, swing: 0, time: 0, arrived: 1, flying: 0, round: 0 });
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
    for (let image = 0; image < 120; image++) tour.advance(ONE_IMAGE);
    expect(tour.moment()).toMatchObject({ place: 0 });

    tour.holdAtCollar(false);
    for (let image = 0; image < 120; image++) tour.advance(ONE_IMAGE);
    expect(tour.moment().place).toBeGreaterThan(0.5);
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
