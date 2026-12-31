import { describe, expect, it, vi } from 'vitest';
import { createTourOfTheOpenShop } from './openShop.fixture';
import { scrollTo, STOPS, WALK_LENGTH } from './stops';
import { createTour } from './tour';

describe('the visit of the shop', () => {
  it('starts in the street, goes along the fridges from the latest project, and ends at the till', () => {
    expect(STOPS).toEqual(['street', 'kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma', 'till']);
    expect(createTour().stop.get()).toBe('street');
  });

  it('goes to the next stop and to the one before', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('kasten'));

    tour.goForward();
    tour.goBack();

    expect(scrollRequest.mock.calls).toEqual([[scrollTo('e-commerce')], [scrollTo('street')]]);
  });

  it('opens the doors of the shop with the key that goes forward', () => {
    const tour = createTour();

    tour.goForward();

    expect(tour.isOpen.get()).toBe(true);
  });

  it('tells each change to those who draw it', () => {
    const tour = createTour();
    const change = vi.fn();
    tour.onChange(change);

    tour.followScroll(1.2);

    expect(change).toHaveBeenCalledTimes(1);
  });
});

describe('the ticket', () => {
  it.each(STOPS)('is not out yet at %s', (stop) => {
    const { tour } = tourScrolledTo(scrollTo(stop));

    expect(tour.isTicketOut.get()).toBe(false);
  });

  it('comes over the till as the page goes on, and goes back', () => {
    const { tour } = tourScrolledTo(WALK_LENGTH + 0.3);

    expect(tour.isTicketOut.get()).toBe(true);
    expect(tour.stop.get()).toBe('till');

    tour.followScroll(WALK_LENGTH);
    expect(tour.isTicketOut.get()).toBe(false);
  });

  it('can be asked for from the street, without the walk', () => {
    const { tour, scrollRequest } = tourScrolledTo(0);

    tour.goToTicket();

    expect(scrollRequest.mock.lastCall?.[0]).toBeGreaterThan(WALK_LENGTH);
  });

  it('is what comes after the till', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('till'));

    tour.goForward();

    expect(scrollRequest.mock.lastCall?.[0]).toBeGreaterThan(WALK_LENGTH);
  });
});

describe('the fridges', () => {
  const SECOND = 1;

  it('stay shut until the scene draws them: nothing would move, and the page would be stuck', () => {
    const { tour, scrollRequest } = tourNotDrawnYet(scrollTo('kasten'));

    tour.openDoor('enigma');
    expect(tour.isDrawn.get()).toBe(false);
    expect(tour.opening()).toEqual({ phase: 'shut' });
    expect(scrollRequest).not.toHaveBeenCalled();

    tour.advance(0);
    tour.openDoor('enigma');
    expect(tour.isDrawn.get()).toBe(true);
    expect(tour.opening()).toMatchObject({ phase: 'opening', project: 'enigma' });
  });

  it('open one at a time, and the page comes in front of the one that opens', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('kasten'));

    tour.openDoor('enigma');
    tour.openDoor('kasten');

    expect(tour.opening()).toMatchObject({ phase: 'opening', project: 'enigma' });
    expect(scrollRequest.mock.calls).toEqual([[scrollTo('enigma')]]);
  });

  it('keep the visitor there until their door is shut', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('kasten'));
    tour.openDoor('kasten');

    tour.goForward();
    tour.goBack();
    tour.goToTicket();

    expect(scrollRequest).not.toHaveBeenCalled();
  });

  it('tell what is out only when it changes, not at each image', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    const told = vi.fn();
    tour.productOut.subscribe(() => told(tour.productOut.get()));

    tour.openDoor('kasten');
    for (let image = 0; image < 120; image++) tour.advance(SECOND / 60);
    tour.closeDoor();
    for (let image = 0; image < 120; image++) tour.advance(SECOND / 60);

    expect(told.mock.calls).toEqual([
      [{ project: 'kasten', isReadable: false, isPutBack: false }],
      [{ project: 'kasten', isReadable: true, isPutBack: false }],
      [{ project: 'kasten', isReadable: false, isPutBack: true }],
      [null],
    ]);
  });
});

describe('the fog on the glass', () => {
  it('goes from the fridge in view, and only from that one', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));

    tour.wipe('kasten', 2);
    expect(tour.isGlassClear.get()).toBe(true);

    tour.followScroll(scrollTo('e-commerce'));
    expect(tour.isGlassClear.get()).toBe(false);
  });

  it('comes back on the glasses that nobody touches', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.wipe('kasten', 2);

    expect(tour.letFogReturn(4)).toEqual([]);
    expect(tour.letFogReturn(4)).toEqual(['kasten']);
    tour.letFogReturn(20);

    expect(tour.isGlassClear.get()).toBe(false);
  });

  it('is whole again at once when the words written in it change', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.wipe('kasten', 2);

    tour.fogAgain('kasten');

    expect(tour.isGlassClear.get()).toBe(false);
  });

  it('does not come back while the door is open', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.wipe('kasten', 2);
    tour.openDoor('kasten');

    expect(tour.letFogReturn(30)).toEqual([]);
    expect(tour.isGlassClear.get()).toBe(true);
  });
});

describe('the fog in front of a finger, which only moves the visitor', () => {
  it('leaves by itself the glass of the fridge in view', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.pressWith('finger');

    tour.letFogLeave(2);

    expect(tour.isGlassClear.get()).toBe(true);
  });

  it('leaves little by little, and says how much of it goes each time until none is left', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.pressWith('finger');

    const gone = [0.5, 0.25, 0.25, 0.25].map((elapsed) => tour.letFogLeave(elapsed));

    expect(gone).toEqual([
      { project: 'kasten', share: 0.5 },
      { project: 'kasten', share: 0.5 },
      { project: 'kasten', share: 1 },
      null,
    ]);
  });

  it('does not come back while the visitor stays there', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.pressWith('finger');
    tour.letFogLeave(1);

    expect(tour.letFogReturn(30)).toEqual([]);
    expect(tour.isGlassClear.get()).toBe(true);
  });

  it('leaves again when the visitor goes back to a fridge that was fogging up', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.pressWith('finger');
    tour.letFogLeave(1);
    tour.followScroll(scrollTo('e-commerce'));
    tour.letFogReturn(8);

    tour.followScroll(scrollTo('kasten'));

    expect(tour.letFogLeave(0.5)).toEqual({ project: 'kasten', share: 0.5 });
  });

  it('is no longer to wipe, which those who draw the shop are told', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    const change = vi.fn();
    tour.onChange(change);
    expect(tour.isToWipe.get()).toBe(true);

    tour.pressWith('finger');

    expect(tour.isToWipe.get()).toBe(false);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('waits for the visitor to be inside', () => {
    const tour = createTour();
    tour.pressWith('finger');
    tour.enter();
    tour.followScroll(scrollTo('kasten'));

    tour.letFogLeave(2);

    expect(tour.isGlassClear.get()).toBe(false);
  });
});

function tourScrolledTo(scrolled: number) {
  const visit = tourNotDrawnYet(scrolled);
  visit.tour.advance(0);
  return visit;
}

function tourNotDrawnYet(scrolled: number) {
  const tour = createTourOfTheOpenShop();
  const scrollRequest = vi.fn();
  tour.onScrollRequest(scrollRequest);
  tour.followScroll(scrolled);
  return { tour, scrollRequest };
}
