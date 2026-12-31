import { useEffect } from 'react';
import type { Tour } from '../tour';

/** Tells what the visitor presses with. A pen moves the page as a finger does. */
export function useHand(tour: Tour) {
  useEffect(() => {
    const listening = new AbortController();
    const tell = ({ pointerType }: PointerEvent) => tour.pressWith(pointerType === 'mouse' ? 'mouse' : 'finger');
    // Why the window: the first press is often on a button over the scene, to go in.
    window.addEventListener('pointerdown', tell, { capture: true, signal: listening.signal });
    return () => listening.abort();
  }, [tour]);
}
