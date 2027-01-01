import type { Tour } from '../tour';
import type { createTrail } from './trail';

interface Followed {
  tour: Pick<Tour, 'lookAt' | 'prefersLessMotion'>;
  trail: Pick<ReturnType<typeof createTrail>, 'touch' | 'lift'>;
  signal: AbortSignal;
}

/** The avatar turns to the mouse, which leaves its trail. Not to a finger: it scrolls the page, and hides what it is on. */
export function followPointer({ tour, trail, signal }: Followed) {
  window.addEventListener(
    'pointermove',
    ({ pointerType, clientX, clientY }) => {
      if (pointerType !== 'mouse' || tour.prefersLessMotion()) return;
      trail.touch({ x: clientX, y: clientY });
      tour.lookAt({ x: (clientX / window.innerWidth) * 2 - 1, y: 1 - (clientY / window.innerHeight) * 2 });
    },
    { signal },
  );
  document.documentElement.addEventListener(
    'pointerleave',
    () => {
      trail.lift();
      tour.lookAt({ x: 0, y: 0 });
    },
    { signal },
  );
}
