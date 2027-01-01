import { describe, expect, it } from 'vitest';
import { STOP_LINE, STOPS } from './stops';
import { createTour } from './tour';

const LONG_ENOUGH = 5;
const ONE_IMAGE = 1 / 60;
const scrollOf = STOP_LINE.scrollTo;

describe('the tour of the fitting room', () => {
  it('stands at once where the page opens', () => {
    const tour = createTour();

    tour.startAt(scrollOf('kasten'));

    expect(tour.moment().place).toBe(STOPS.indexOf('kasten'));
  });

  it('glides to where the page is scrolled', () => {
    const tour = createTour();
    tour.startAt(0);

    tour.followScroll(scrollOf('kasten'));
    tour.advance(ONE_IMAGE);
    const { place } = tour.moment();

    expect(place).toBeGreaterThan(0);
    expect(place).toBeLessThan(STOPS.indexOf('kasten'));
    tour.advance(LONG_ENOUGH);
    expect(tour.moment().place).toBe(STOPS.indexOf('kasten'));
  });

  it('goes to the stop after or before the one in view, and no further than the last ones', () => {
    const tour = createTour();
    const asked: number[] = [];
    // On a page that scrolls where it is asked to, at once.
    tour.onScrollRequest((scroll) => {
      asked.push(scroll);
      tour.followScroll(scroll);
    });

    tour.goBack();
    tour.goFurther();
    tour.goFurther();
    tour.goBack();
    tour.startAt(scrollOf('contact'));
    tour.goFurther();

    expect(asked).toEqual([1, 2, 1]);
  });

  it('never rests, since the avatar floats', () => {
    const tour = createTour();

    tour.advance(LONG_ENOUGH);

    expect(tour.moment().floating).toBe(LONG_ENOUGH);
    expect(tour.isMoving()).toBe(true);
  });

  it('has the projects turn around the avatar for as long as the visitor stays', () => {
    const tour = createTour();
    tour.startAt(scrollOf('kasten'));

    tour.advance(ONE_IMAGE);
    const { turned } = tour.moment();
    tour.advance(ONE_IMAGE);

    expect(turned).toBeGreaterThan(0);
    expect(tour.moment().turned).toBeGreaterThan(turned);
  });

  it('puts the project in view back beside the avatar for who asks for less motion on the way', () => {
    const tour = createTour();
    tour.startAt(scrollOf('kasten'));
    tour.advance(LONG_ENOUGH);

    tour.preferLessMotion(true);
    tour.advance(ONE_IMAGE);

    expect(tour.moment().turned % 1).toBe(0);
  });

  it('goes from stop to stop at once, without floating, for who prefers less motion', () => {
    const tour = createTour();
    tour.preferLessMotion(true);
    tour.startAt(0);

    tour.followScroll(scrollOf('kasten') - 0.4);
    tour.advance(ONE_IMAGE);

    expect(tour.moment()).toMatchObject({ place: STOPS.indexOf('kasten'), floating: 0, turned: 0 });
    expect(tour.isMoving()).toBe(false);
  });

  it('lets everything go little by little without gravity, then takes it back', () => {
    const tour = createTour();
    expect(tour.moment().adrift).toBe(0);

    tour.switchGravity(false);
    tour.advance(ONE_IMAGE);

    expect(tour.hasGravity.get()).toBe(false);
    expect(tour.moment().adrift).toBeGreaterThan(0);
    expect(tour.moment().adrift).toBeLessThan(0.1);
    tour.advance(LONG_ENOUGH * 2);
    expect(tour.moment().adrift).toBe(1);
    tour.switchGravity(true);
    tour.advance(LONG_ENOUGH * 2);
    expect(tour.moment().adrift).toBe(0);
  });

  it('loses its gravity at once for who prefers less motion, and draws it', () => {
    const tour = createTour();
    tour.preferLessMotion(true);
    let changes = 0;
    tour.onChange(() => (changes += 1));

    tour.switchGravity(false);
    tour.advance(ONE_IMAGE);

    expect(changes).toBe(1);
    expect(tour.moment()).toMatchObject({ floating: 0, adrift: 1 });
    expect(tour.isMoving()).toBe(false);
  });

  it('follows little by little what the visitor points at, then looks ahead again', () => {
    const tour = createTour();

    tour.lookAt({ x: 1, y: -1 });
    tour.advance(ONE_IMAGE);
    expect(tour.moment().gaze.x).toBeGreaterThan(0);
    expect(tour.moment().gaze.x).toBeLessThan(0.5);
    tour.advance(LONG_ENOUGH);
    expect(tour.moment().gaze).toEqual({ x: 1, y: -1 });

    tour.lookAt({ x: 0, y: 0 });
    tour.advance(LONG_ENOUGH);
    expect(tour.moment().gaze).toEqual({ x: 0, y: 0 });
  });

  it('follows nothing for who prefers less motion', () => {
    const tour = createTour();
    tour.preferLessMotion(true);

    tour.lookAt({ x: 1, y: 1 });
    tour.advance(ONE_IMAGE);

    expect(tour.moment().gaze).toEqual({ x: 0, y: 0 });
  });

  it('comes in when the page opens at the start, little by little', () => {
    const tour = createTour();
    tour.startAt(0);
    expect(tour.moment().entered).toBe(0);

    tour.advance(0.5);
    expect(tour.moment().entered).toBeGreaterThan(0);
    expect(tour.moment().entered).toBeLessThan(1);
    tour.advance(LONG_ENOUGH);
    expect(tour.moment().entered).toBe(1);
  });

  it('is already there when the page opens further, or for who prefers less motion', () => {
    const [further, still] = [createTour(), createTour()];
    further.startAt(scrollOf('kasten'));
    still.startAt(0);
    still.preferLessMotion(true);
    still.advance(ONE_IMAGE);

    expect(further.moment().entered).toBe(1);
    expect(still.moment().entered).toBe(1);
  });

  it('tells when there is something new to draw', () => {
    const tour = createTour();
    let changes = 0;
    tour.onChange(() => (changes += 1));

    tour.followScroll(1);

    expect(changes).toBe(1);
  });
});
