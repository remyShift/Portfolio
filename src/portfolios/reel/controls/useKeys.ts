import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** The arrows go from frame to frame, the same way as they scroll a page. While a story is told, they scroll it. */
export function useKeys(tour: Tour) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = { ArrowDown: tour.goFurther, ArrowUp: tour.goBack };
    return followKeys({
      isUsed: (key) => key in moves && tour.opened.get() === null,
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [tour]);
}
