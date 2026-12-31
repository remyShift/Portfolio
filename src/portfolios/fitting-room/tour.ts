import { approach } from '@/scene/approach';
import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { type Moving, springAfter } from '@/scene/spring';
import { type Stop, STOP_LINE } from './stops';

/** What the scene shows at an instant. */
export interface Moment {
  /** Where the visit is, in stops from the first one. */
  place: number;
  /** For how many seconds the avatar has been floating. */
  floating: number;
  /** From 0, held by gravity, to 1, let go. */
  adrift: number;
}

// Slow: things leave their place as in the weightless room of a space station.
const LETTING_GO = 1.6;

/** Where the visitor is in the fitting room. */
export interface Tour extends Omit<Itinerary<Stop>, 'place' | 'scrolledPlace' | 'askToScroll'> {
  moment: () => Moment;
  /** Goes to the next stop. */
  goFurther: () => void;
  goBack: () => void;
  hasGravity: Observed<boolean>;
  switchGravity: (isOn: boolean) => void;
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
  const hasGravity = createObservable(true);
  let drift: Moving = { position: 0, speed: 0 };

  return {
    ...itinerary,
    startAt: (scrolled) => {
      itinerary.startAt(scrolled);
      place = itinerary.place();
    },
    moment: () => ({ place, floating, adrift: drift.position }),
    goFurther: () => itinerary.goTo(STOP_LINE.after(itinerary.scrolledPlace())),
    goBack: () => itinerary.goTo(STOP_LINE.before(itinerary.scrolledPlace())),
    hasGravity,
    switchGravity: (isOn) => {
      hasGravity.set(isOn);
      changes.tell();
    },
    advance: (elapsed) => {
      const spent = prefersLessMotion() ? Infinity : elapsed;
      place = approach(place, itinerary.place(), spent);
      drift = springAfter(drift, { target: hasGravity.get() ? 0 : 1, stiffness: LETTING_GO }, spent);
      if (!prefersLessMotion()) floating += elapsed;
    },
    isMoving: () => !prefersLessMotion(),
    onChange: changes.listen,
  };
}
