import { approach } from '@/scene/approach';
import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { type Moving, springAfter } from '@/scene/spring';
import { type Stop, STOP_LINE } from './stops';
import { turnedAfter } from './turning';

/** What the scene shows at an instant. */
export interface Moment {
  /** Where the visit is, in stops from the first one. */
  place: number;
  /** For how many seconds the avatar has been floating. */
  floating: number;
  /** How many turns the projects have made around the avatar by themselves. */
  turned: number;
  /** From 0, held by gravity, to 1, let go. */
  adrift: number;
  /** What the avatar is turned to. Nothing in particular is at the middle. */
  gaze: Direction;
  /** From 0, when the page opens, to 1, once the avatar has come in. */
  entered: number;
}

/** From the middle of the screen: 1 is its right edge, and its top one. */
export interface Direction {
  x: number;
  y: number;
}

const AHEAD: Direction = { x: 0, y: 0 };
/** An avatar that has come in, and that nothing moves. */
export const AT_REST: Moment = { place: 0, floating: 0, turned: 0, adrift: 0, gaze: AHEAD, entered: 1 };

// Slow: things leave their place as in the weightless room of a space station.
const LETTING_GO = 1.6;
/** In seconds. */
const ENTRANCE = 1.8;

/** Where the visitor is in the fitting room. */
export interface Tour extends Omit<Itinerary<Stop>, 'place' | 'scrolledPlace' | 'askToScroll'> {
  moment: () => Moment;
  /** Goes to the next stop. */
  goFurther: () => void;
  goBack: () => void;
  hasGravity: Observed<boolean>;
  switchGravity: (isOn: boolean) => void;
  /** The visitor points there. */
  lookAt: (direction: Direction) => void;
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
  let { place, floating, turned, gaze } = AT_REST;
  let pointedAt = AHEAD;
  let entered = 0;
  const gravity = createGravity(changes.tell);

  return {
    ...itinerary,
    startAt: (scrolled) => {
      itinerary.startAt(scrolled);
      place = itinerary.place();
      // Why: what it comes in with would hide the words of another stop.
      if (place > 0) entered = 1;
    },
    moment: () => ({ place, floating, turned, adrift: gravity.adrift(), gaze, entered }),
    goFurther: () => itinerary.goTo(STOP_LINE.after(itinerary.scrolledPlace())),
    goBack: () => itinerary.goTo(STOP_LINE.before(itinerary.scrolledPlace())),
    hasGravity: gravity.isOn,
    switchGravity: gravity.switchTo,
    lookAt: (direction) => {
      pointedAt = direction;
    },
    advance: (elapsed) => {
      const spent = prefersLessMotion() ? Infinity : elapsed;
      place = approach(place, itinerary.place(), spent);
      gravity.advance(spent);
      entered = Math.min(1, entered + spent / ENTRANCE);
      if (prefersLessMotion()) {
        turned = Math.round(turned);
        return;
      }
      floating += elapsed;
      turned = turnedAfter(turned, place, elapsed);
      gaze = { x: approach(gaze.x, pointedAt.x, elapsed), y: approach(gaze.y, pointedAt.y, elapsed) };
    },
    isMoving: () => !prefersLessMotion(),
    onChange: changes.listen,
  };
}

/** Takes the avatar back, or lets it go, little by little. */
function createGravity(onSwitch: () => void) {
  const isOn = createObservable(true);
  let drift: Moving = { position: 0, speed: 0 };

  return {
    isOn,
    switchTo: (wanted: boolean) => {
      isOn.set(wanted);
      onSwitch();
    },
    adrift: () => drift.position,
    advance: (elapsed: number) => {
      drift = springAfter(drift, { target: isOn.get() ? 0 : 1, stiffness: LETTING_GO }, elapsed);
    },
  };
}
