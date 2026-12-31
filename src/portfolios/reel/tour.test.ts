import { describe, expect, it } from 'vitest';
import type { Strip } from './strip';
import { createTour, type Tour } from './tour';

const STRIP: Strip = [
  { kind: 'opening', id: 'opening', month: '2027-01' },
  { kind: 'step', id: 'second-job', month: '2023-04' },
  { kind: 'step', id: 'first-job', month: '2020-09' },
  { kind: 'ending', id: 'to-be-continued', month: '2020-09' },
];
const LAST = STRIP.length - 1;

/** A page that goes where the tour asks, as the browser does. */
function visit(): Tour {
  const tour = createTour(STRIP);
  tour.onScrollRequest(tour.followScroll);
  tour.startAt(0);
  return tour;
}

function letSecondsGoBy(tour: Tour, seconds: number) {
  const image = 1 / 60;
  for (let elapsed = 0; elapsed < seconds; elapsed += image) tour.advance(image);
}

describe('going along the strip', () => {
  it('goes to the frame after the one in view, and back', () => {
    const tour = visit();

    tour.goFurther();
    tour.goFurther();
    expect(tour.stop.get()).toBe('first-job');

    tour.goBack();
    expect(tour.stop.get()).toBe('second-job');
  });
});

describe('rewinding by itself', () => {
  it('runs the film to its end, then stops', () => {
    const tour = visit();

    tour.toggleRewind();
    expect(tour.isRewinding.get()).toBe(true);
    letSecondsGoBy(tour, 60);

    expect(tour.place()).toBe(LAST);
    expect(tour.isRewinding.get()).toBe(false);
  });

  it('starts from where the visitor has scrolled', () => {
    const tour = visit();
    tour.followScroll(2);

    tour.toggleRewind();
    letSecondsGoBy(tour, 0.1);

    expect(tour.place()).toBeGreaterThan(2);
  });

  it('runs back to today from the end of the film', () => {
    const tour = visit();
    tour.followScroll(LAST);

    tour.toggleRewind();
    letSecondsGoBy(tour, 60);

    expect(tour.place()).toBe(0);
    expect(tour.isRewinding.get()).toBe(false);
  });

  it('runs back to today from a little past the end, where a phone with its bars showing can scroll', () => {
    const tour = visit();
    tour.followScroll(LAST + 0.1);

    tour.toggleRewind();
    letSecondsGoBy(tour, 60);

    expect(tour.place()).toBe(0);
  });

  it('stops as soon as the visitor takes the page back', () => {
    const tour = visit();
    tour.toggleRewind();
    letSecondsGoBy(tour, 1);

    tour.takeBack();
    const place = tour.place();
    letSecondsGoBy(tour, 1);

    expect(tour.isRewinding.get()).toBe(false);
    expect(tour.place()).toBe(place);
  });

  it('stops when the visitor asks for a frame', () => {
    for (const ask of [
      (tour: Tour) => tour.goFurther(),
      (tour: Tour) => tour.goBack(),
      (tour: Tour) => tour.goTo('first-job'),
    ]) {
      const tour = visit();
      tour.followScroll(1);
      tour.toggleRewind();

      ask(tour);

      expect(tour.isRewinding.get()).toBe(false);
    }
  });
});

describe('drawing the film', () => {
  it('asks for an image when the page scrolls, and when the film starts to run', () => {
    const tour = visit();
    let images = 0;
    tour.onChange(() => images++);

    tour.followScroll(1);
    expect(images).toBe(1);

    tour.toggleRewind();
    expect(images).toBe(2);
  });
});

describe('opening a frame', () => {
  it('opens the one in view and stops the film', () => {
    const tour = visit();
    tour.followScroll(1);
    tour.toggleRewind();

    tour.open();
    expect(tour.opened.get()).toBe('second-job');
    expect(tour.isRewinding.get()).toBe(false);

    tour.close();
    expect(tour.opened.get()).toBeNull();
  });

  it('has nothing more to tell of the two ends of the film', () => {
    const tour = visit();

    tour.open();
    expect(tour.opened.get()).toBeNull();

    tour.followScroll(LAST);
    tour.open();
    expect(tour.opened.get()).toBeNull();
  });
});

describe('pressing a frame of the film', () => {
  it('opens the one in view, and brings another one in view first', () => {
    const tour = visit();
    tour.followScroll(1);

    tour.press('first-job');
    expect(tour.stop.get()).toBe('first-job');
    expect(tour.opened.get()).toBeNull();

    tour.press('first-job');
    expect(tour.opened.get()).toBe('first-job');
  });
});
