import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Point } from '../strokes';

/**
 * Tells where the finger or the mouse is, in the units of the scene at the distance of the line, and when it is gone. The
 * page is in front of the scene, so the whole window is listened to.
 */
export function useFinger(onTouch: (finger: Point | null) => void) {
  const get = useThree((state) => state.get);

  useEffect(() => {
    const listening = new AbortController();
    const options = { passive: true, signal: listening.signal };
    const touch = ({ clientX, clientY }: Pick<MouseEvent, 'clientX' | 'clientY'>) => {
      const { size, viewport } = get();
      onTouch({
        x: (clientX / size.width - 0.5) * viewport.width,
        y: (0.5 - clientY / size.height) * viewport.height,
      });
    };
    const leave = () => onTouch(null);

    window.addEventListener('pointermove', (event) => event.pointerType === 'mouse' && touch(event), options);
    document.documentElement.addEventListener('pointerleave', leave, options);
    // Why not the pointer events for a finger too: the browser stops them as soon as the finger scrolls the page.
    for (const name of ['touchstart', 'touchmove'] as const) {
      window.addEventListener(name, ({ touches: [finger] }) => finger && touch(finger), options);
    }
    for (const name of ['touchend', 'touchcancel']) window.addEventListener(name, leave, options);
    return () => listening.abort();
  }, [get, onTouch]);
}
