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

  it('never rests, since the avatar floats', () => {
    const tour = createTour();

    tour.advance(LONG_ENOUGH);

    expect(tour.moment().floating).toBe(LONG_ENOUGH);
    expect(tour.isMoving()).toBe(true);
  });

  it('goes from stop to stop at once, without floating, for who prefers less motion', () => {
    const tour = createTour();
    tour.preferLessMotion(true);
    tour.startAt(0);

    tour.followScroll(scrollOf('kasten') - 0.4);
    tour.advance(ONE_IMAGE);

    expect(tour.moment()).toEqual({ place: STOPS.indexOf('kasten'), floating: 0 });
    expect(tour.isMoving()).toBe(false);
  });

  it('tells when there is something new to draw', () => {
    const tour = createTour();
    let changes = 0;
    tour.onChange(() => (changes += 1));

    tour.followScroll(1);

    expect(changes).toBe(1);
  });
});
