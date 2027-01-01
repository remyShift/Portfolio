import { approach } from '@/scene/approach';
import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import type { Descent, Stop } from './descent';
import { AT_REST, swingAfter } from './swing';
import { createTakeOff, type Flying } from './takeOff';

/** What the scene shows at an instant. */
export interface Moment extends Flying {
  /** Where the way down is, in stops from the collar. */
  place: number;
  /** Of what hangs, in radians. */
  swing: number;
  /** For how many seconds he has been breathing, among clouds that drift. */
  time: number;
}

/** Where the visitor is on the giant. */
export interface Tour extends Omit<Itinerary<Stop>, 'place' | 'scrolledPlace' | 'askToScroll'> {
  moment: () => Moment;
  /** The tag or the patch that the visitor points at, which comes towards them. */
  lifted: () => string | null;
  lift: (hung: string | null) => void;
  /** Keeps the visitor at the collar, until all that he wears further down has come. */
  holdAtCollar: (isHeld: boolean) => void;
  /** Lets who flies around him come, once they are ready to be drawn. */
  callVisitors: () => void;
  /** Whether what he wears further down can be sent to the graphics card, which would make who comes in jerk. */
  canPrepareTheRest: () => boolean;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Whether the next image differs from this one. */
  isMoving: () => boolean;
  /** Calls back each time the visitor changes something that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

export function createTour({ line }: Pick<Descent, 'line'>): Tour {
  const changes = createListeners<void>();
  const itinerary = createItinerary(line, changes.tell);
  let [place, swinging] = [itinerary.place(), AT_REST];
  const visitors = createTakeOff();
  let [time, isHeld] = [0, false];
  const destination = () => (isHeld ? 0 : itinerary.place());

  return {
    ...itinerary,
    ...createFinger(changes.tell),
    startAt: (scrolled) => {
      itinerary.startAt(scrolled);
      place = destination();
    },
    holdAtCollar: (asked) => {
      isHeld = asked;
      if (isHeld) place = 0;
      changes.tell();
    },
    callVisitors: visitors.call,
    canPrepareTheRest: () => visitors.now().arrived === 1 || itinerary.hasScrolled.get(),
    moment: () => ({ place, swing: swinging.angle, time, ...visitors.now() }),
    advance: (elapsed) => {
      if (itinerary.prefersLessMotion()) {
        place = destination();
        swinging = AT_REST;
        visitors.beThere();
        return;
      }
      if (elapsed <= 0) return;
      const was = place;
      place = approach(place, destination(), elapsed);
      swinging = swingAfter(swinging, elapsed, (place - was) / elapsed);
      time += elapsed;
      visitors.advance(elapsed, place);
    },
    isMoving: () => !itinerary.prefersLessMotion(),
    onChange: changes.listen,
  };
}

/** What the visitor points at. */
function createFinger(tellChange: () => void): Pick<Tour, 'lifted' | 'lift'> {
  let lifted: string | null = null;
  return {
    lifted: () => lifted,
    lift: (hung) => {
      lifted = hung;
      tellChange();
    },
  };
}
