import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Tour } from '../tour';

/** The arrows go from stop to stop, the same way as they scroll a page: down for what comes next. */
export function useKeys({ goFurther, goBack }: Pick<Tour, 'goFurther' | 'goBack'>) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = {
      ArrowDown: goFurther,
      ArrowRight: goFurther,
      ArrowUp: goBack,
      ArrowLeft: goBack,
    };
    return followKeys({
      isUsed: (key) => key in moves && !isReadingLongWords(),
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [goFurther, goBack]);
}

/** The career scrolls by itself where the screen is too small for it. */
function isReadingLongWords(): boolean {
  const words = document.activeElement?.closest('[data-in-view]');
  return words ? words.scrollHeight > words.clientHeight : false;
}
