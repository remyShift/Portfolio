import { createListeners } from '@/scene/listeners';
import { scrollToStop } from './pageScroll';

/** Where the visitor asks to go without scrolling the page. */
export interface Wishes {
  /** Goes there without showing the stops between, when it is far. */
  goTo: (stop: number) => void;
  goForward: () => void;
  goBack: () => void;
  /** Calls back with how far to scroll the page, in screens, for it to be where the visitor wants to go. */
  onScrollRequest: (listener: (scrolled: number) => void) => () => void;
}

interface Line {
  /** The stop where the page is, or the closest. */
  closest: () => number;
  lastStop: number;
}

/** The wishes, and what takes the last one: a stop, or null when the visitor has asked for nothing since. */
export function createWishes({ closest, lastStop }: Line): [Wishes, () => number | null] {
  const requests = createListeners<number>();
  let wished: number | null = null;

  const goTo = (stop: number) => {
    wished = Math.min(Math.max(stop, 0), lastStop);
    requests.tell(scrollToStop(wished));
  };
  const takeWish = () => {
    const stop = wished;
    wished = null;
    return stop;
  };
  const wishes = {
    goTo,
    goForward: () => goTo(closest() + 1),
    goBack: () => goTo(closest() - 1),
    onScrollRequest: requests.listen,
  };
  return [wishes, takeWish];
}
