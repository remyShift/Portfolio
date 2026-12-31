import { approach } from '@/scene/approach';
import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { type Stop, STOP_LINE } from './stops';

/** What the scene shows at an instant. */
export interface Moment {
  /** Where the visit is, in stops from the first one. */
  place: number;
  /** For how many seconds the avatar has been floating. */
  floating: number;
}

/** Where the visitor is in the fitting room. */
export interface Tour extends Omit<Itinerary<Stop>, 'place' | 'scrolledPlace' | 'askToScroll'> {
  moment: () => Moment;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Whether the next image differs from this one. */
  isMoving: () => boolean;
  /** Calls back each time the visitor changes something that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

export function createTour(): Tour {
  const changes = createListeners<void>();
  const itinerary = createItinerary(STOP_LINE, changes.tell);
  const { prefersLessMotion } = itinerary;
  let place = itinerary.place();
  let floating = 0;

  return {
    ...itinerary,
    startAt: (scrolled) => {
      itinerary.startAt(scrolled);
      place = itinerary.place();
    },
    moment: () => ({ place, floating }),
    advance: (elapsed) => {
      place = approach(place, itinerary.place(), prefersLessMotion() ? Infinity : elapsed);
      if (!prefersLessMotion()) floating += elapsed;
    },
    isMoving: () => !prefersLessMotion(),
    onChange: changes.listen,
  };
}
