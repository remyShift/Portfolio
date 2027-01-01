import { approach } from '@/scene/approach';
import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import type { Descent, Stop } from './descent';
import { AT_REST, swingAfter } from './swing';

/** What the scene shows at an instant. */
export interface Moment {
  /** Where the way down is, in stops from the collar. */
  place: number;
  /** Of what hangs, in radians. */
  swing: number;
  /** For how many seconds he has been breathing, among clouds that drift. */
  time: number;
  /** How far who flies around him has come: 0 out of the screen, 1 beside him. They load with him, and would pop up. */
  arrived: number;
}

/** Where the visitor is on the giant. */
export interface Tour extends Omit<Itinerary<Stop>, 'place' | 'scrolledPlace' | 'askToScroll'> {
  moment: () => Moment;
  /** The tag or the patch that the visitor points at, which comes towards them. */
  lifted: () => string | null;
  lift: (hung: string | null) => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Whether the next image differs from this one. */
  isMoving: () => boolean;
  /** Calls back each time the visitor changes something that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

const SECONDS_TO_ARRIVE = 3.2;
const arrivedAfter = (time: number) => Math.min(time / SECONDS_TO_ARRIVE, 1);

export function createTour({ line }: Pick<Descent, 'line'>): Tour {
  const changes = createListeners<void>();
  const itinerary = createItinerary(line, changes.tell);
  const { prefersLessMotion } = itinerary;
  let place = itinerary.place();
  let swinging = AT_REST;
  let time = 0;
  let lifted: string | null = null;

  return {
    ...itinerary,
    startAt: (scrolled) => {
      itinerary.startAt(scrolled);
      place = itinerary.place();
    },
    moment: () => ({ place, swing: swinging.angle, time, arrived: prefersLessMotion() ? 1 : arrivedAfter(time) }),
    advance: (elapsed) => {
      if (prefersLessMotion()) {
        place = itinerary.place();
        swinging = AT_REST;
        return;
      }
      if (elapsed <= 0) return;
      const was = place;
      place = approach(place, itinerary.place(), elapsed);
      swinging = swingAfter(swinging, elapsed, (place - was) / elapsed);
      time += elapsed;
    },
    lifted: () => lifted,
    lift: (hung) => {
      lifted = hung;
      changes.tell();
    },
    isMoving: () => !prefersLessMotion(),
    onChange: changes.listen,
  };
}
