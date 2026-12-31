import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Wishes } from '../wishes';

/** The arrows go from stop to stop, the same way as they scroll a page: down for what comes next. */
export function useKeys({ goForward, goBack }: Pick<Wishes, 'goForward' | 'goBack'>) {
  useEffect(() => {
    const moves: Partial<Record<string, () => void>> = {
      ArrowDown: goForward,
      ArrowRight: goForward,
      ArrowUp: goBack,
      ArrowLeft: goBack,
    };
    return followKeys({
      isUsed: (key) => key in moves && !isInADialog(),
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [goForward, goBack]);
}

function isInADialog(): boolean {
  return Boolean(document.activeElement?.closest('dialog'));
}
