import { createListeners } from '@/scene/listeners';
import type { Stop } from '../stops';

/** Where the words of each stop are over the scene, for the avatar to stand clear of them. */
export interface WordsOnScreen {
  /** From the top of the screen, in pixels. None until they have been laid out. */
  topOf: (stop: Stop) => number | undefined;
  /** Returns what stops following them. */
  follow: (stop: Stop, element: HTMLElement) => () => void;
  /** Returns what stops listening. */
  onChange: (listener: () => void) => () => void;
}

export function createWordsOnScreen(): WordsOnScreen {
  const tops = new Map<Stop, number>();
  const changes = createListeners<void>();
  return {
    topOf: (stop) => tops.get(stop),
    follow: (stop, element) => {
      const observer = new ResizeObserver(() => {
        tops.set(stop, element.offsetTop);
        changes.tell();
      });
      observer.observe(element);
      // Why: turning a phone can move the words without resizing them.
      if (element.offsetParent) observer.observe(element.offsetParent);
      return () => observer.disconnect();
    },
    onChange: changes.listen,
  };
}
