import { useEffect } from 'react';
import type { Tour } from '../tour';

const SCROLLING_KEYS = [' ', 'PageDown', 'PageUp', 'Home', 'End'];

/** Whatever scrolls the page by hand takes it back from the film that runs by itself. */
export function useHand(tour: Tour) {
  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const takeBackWithAKey = ({ key, target }: KeyboardEvent) => {
      // Why: the space bar presses the button that has the focus, and the page does not move.
      const isPressing = target instanceof Element && target.closest('button, a') !== null && key === ' ';
      if (SCROLLING_KEYS.includes(key) && !isPressing) tour.takeBack();
    };
    window.addEventListener('wheel', tour.takeBack, { passive: true, signal });
    window.addEventListener('touchmove', tour.takeBack, { passive: true, signal });
    window.addEventListener('keydown', takeBackWithAKey, { signal });
    return () => listening.abort();
  }, [tour]);
}
