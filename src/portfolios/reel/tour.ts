import { createItinerary, type Itinerary } from '@/scene/itinerary';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { createStopLine } from '@/scene/stopLine';
import { hasAStory, type Strip } from './strip';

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
  /** The frame whose story is told over the film. */
  opened: Observed<string | null>;
  /** Tells the story of the frame in view, if it has one. */
  open: () => void;
  close: () => void;
  /** A press on the frame in view opens it. Another one comes in view first. */
  press: (frame: string) => void;
  /** Calls back each time something changes that the scene shows. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
}

export function createTour(strip: Strip): Tour {
  const line = createStopLine([strip[0].id, ...strip.slice(1).map(({ id }) => id)]);
  const changes = createListeners<void>();
  const itinerary = createItinerary(line, changes.tell);
  const { followScroll, ...rewinding } = createRewinding(itinerary, line.length);
  rewinding.isRewinding.subscribe(changes.tell);
  const opened = createObservable<string | null>(null);

  const goTo = (frame: string) => {
    rewinding.takeBack();
    itinerary.goTo(frame);
  };

  const open = () => {
    const inView = itinerary.stop.get();
    if (!strip.some((frame) => frame.id === inView && hasAStory(frame))) return;
    rewinding.takeBack();
    opened.set(inView);
  };

  return {
    ...itinerary,
    ...rewinding,
    startAt: followScroll,
    followScroll,
    goTo,
    goFurther: () => goTo(line.after(itinerary.scrolledPlace())),
    goBack: () => goTo(line.before(itinerary.scrolledPlace())),
    opened,
    open,
    close: () => opened.set(null),
    press: (frame) => (frame === itinerary.stop.get() ? open() : goTo(frame)),
    onChange: changes.listen,
  };
}

// In screens a second: long enough to read the title of a frame.
const REWINDING = 0.6;
// The visitor has already seen it all.
const GOING_BACK_TO_TODAY = -3;
const HALF_A_FRAME = 0.5;

/** The film that runs by itself: it asks the page to scroll, as far as the last frame or back to the first. */
function createRewinding(itinerary: Itinerary<string>, length: number) {
  const isRewinding = createObservable(false);
  let scrolled = 0;
  let speed = REWINDING;

  return {
    isRewinding,
    followScroll: (screens: number) => {
      scrolled = screens;
      itinerary.followScroll(screens);
    },
    toggleRewind: () => {
      speed = scrolled > length - HALF_A_FRAME ? GOING_BACK_TO_TODAY : REWINDING;
      isRewinding.set(!isRewinding.get());
    },
    takeBack: () => isRewinding.set(false),
    advance: (elapsed: number) => {
      if (!isRewinding.get()) return;
      const next = Math.min(Math.max(scrolled + elapsed * speed, 0), length);
      itinerary.askToScroll(next);
      if (next === (speed < 0 ? 0 : length)) isRewinding.set(false);
    },
  };
}
