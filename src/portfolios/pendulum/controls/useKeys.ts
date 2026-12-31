import { useEffect } from 'react';
import { followKeys } from '@/scene/followKeys';
import type { Wishes } from '../wishes';
import { scrollsAnswer } from './answerScroll';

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
      isUsed: (key) => key in moves && !isMenuOpen() && !scrollsAnswer(key),
      onPress: (key) => moves[key]?.(),
      onRelease: () => undefined,
    });
  }, [goForward, goBack]);
}

// Why not where the focus is: a press on an empty part of the menu takes it out.
function isMenuOpen(): boolean {
  return document.querySelector('dialog[open]') !== null;
}
