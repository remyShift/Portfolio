import { useEffect } from 'react';
import type { Observed } from '@/scene/observable';
import { useObservable } from '@/scene/useObservable';
import { PATIENCE } from './arrival';
import type { Draw } from './draw';

const MILLISECONDS = 1000;

/** Takes the wheel away once the scene of the portfolio that starts under it is drawn, or if it never comes. */
export function useReveal(draw: Draw, isDrawn: Observed<boolean>) {
  const isWaking = useObservable(draw.stage) === 'waking';
  const canBeSeen = useObservable(isDrawn);

  useEffect(() => {
    if (!isWaking) return;
    if (canBeSeen) {
      draw.reveal();
      return;
    }
    const timer = setTimeout(draw.reveal, PATIENCE * MILLISECONDS);
    return () => clearTimeout(timer);
  }, [draw, isWaking, canBeSeen]);
}
