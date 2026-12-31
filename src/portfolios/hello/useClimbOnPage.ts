import { type RefObject, useLayoutEffect, useState } from 'react';
import { partOf } from '@/scene/opening';
import { stepRead } from './stepRead';
import type { Visit } from './visit';

// The top of the section is there on the screen when its first step starts to pass.
const COMING = 0.08;

/** The ball climbs with the reader: each child of the list is a step of the career. Returns the one that is read. */
export function useClimbOnPage(visit: Visit, listRef: RefObject<HTMLElement | null>): number {
  const [read, setRead] = useState(0);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const listening = new AbortController();
    const { signal } = listening;
    const follow = () => {
      const step = isSideways(list) ? stepInFront(list) : stepRead(partPassed(list), [...list.children].map(heightOf));
      visit.climbTo(step);
      setRead(step);
    };
    window.addEventListener('scroll', follow, { passive: true, signal });
    list.addEventListener('scroll', follow, { passive: true, signal });
    window.addEventListener('resize', follow, { signal });
    follow();
    return () => listening.abort();
  }, [visit, listRef]);

  return read;
}

/** On a phone, the steps are side by side, so that the stairs stay in view above them. */
function isSideways({ scrollWidth, clientWidth }: HTMLElement): boolean {
  return scrollWidth > clientWidth;
}

function stepInFront({ scrollLeft, scrollWidth, clientWidth, children }: HTMLElement): number {
  return Math.round(partOf(scrollLeft, { from: 0, to: scrollWidth - clientWidth }) * (children.length - 1));
}

/** How much of the section has passed, from 0 to 1, once its end shows. */
function partPassed(list: HTMLElement): number {
  const { top, height } = (list.closest('section') ?? list).getBoundingClientRect();
  return partOf(-top, { from: -window.innerHeight * COMING, to: height - window.innerHeight });
}

function heightOf(step: Element): number {
  return (step as HTMLElement).offsetHeight;
}
