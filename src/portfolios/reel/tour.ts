import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { createStopLine } from '@/scene/stopLine';
import type { Strip } from './strip';

/** Where the visitor is on the strip, and what they ask of it. */
export interface Tour extends Omit<Itinerary<string>, 'askToScroll' | 'scrolledPlace'> {
  /** To the next frame, further in the past. */
  goFurther: () => void;
  goBack: () => void;
  /** Whether the film runs by itself. */
  isRewinding: Observed<boolean>;
  /** Runs the film by itself, or stops it. */
  toggleRewind: () => void;
  /** The visitor moves the page themselves: the film no longer runs by itself. */
  takeBack: () => void;
  /** Calls back each time something changes that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
}

// In screens a second: long enough to read the title of a frame.
const REWINDING = 0.6;
// The visitor has already seen it all.
const GOING_BACK_TO_TODAY = -3;

export function createTour(strip: Strip): Tour {
  const line = createStopLine([strip[0].id, ...strip.slice(1).map(({ id }) => id)]);
  const changes = createListeners<void>();
  const itinerary = createItinerary(line, changes.tell);
  const isRewinding = createObservable(false);
  isRewinding.subscribe(changes.tell);
  let scrolled = 0;
  let speed = REWINDING;
  const followScroll = (screens: number) => {
    scrolled = screens;
    itinerary.followScroll(screens);
  };

  const takeBack = () => isRewinding.set(false);
  const goTo = (frame: string) => {
    takeBack();
    itinerary.goTo(frame);
  };
  const isAtTheEnd = () => line.closestTo(itinerary.scrolledPlace()) === strip.at(-1)?.id;

  return {
    ...itinerary,
    startAt: followScroll,
    followScroll,
    goTo,
    goFurther: () => goTo(line.after(itinerary.scrolledPlace())),
    goBack: () => goTo(line.before(itinerary.scrolledPlace())),
    isRewinding,
    toggleRewind: () => {
      speed = isAtTheEnd() ? GOING_BACK_TO_TODAY : REWINDING;
      isRewinding.set(!isRewinding.get());
    },
    takeBack,
    onChange: changes.listen,
    advance: (elapsed) => {
      if (!isRewinding.get()) return;
      const next = Math.min(Math.max(scrolled + elapsed * speed, 0), line.length);
      itinerary.askToScroll(next);
      if (next === 0 || next === line.length) isRewinding.set(false);
    },
  };
}
