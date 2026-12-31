import { type RefObject, useLayoutEffect } from 'react';
import { placeOnPage } from './pageScroll';
import type { Visit } from './visit';

/** The line follows the page: each child of the page is a section, with its drawing. */
export function useVisitOnPage(visit: Visit, pageRef: RefObject<HTMLElement | null>) {
  // Why: before the first image, or a page that opens further down would show its start for an instant.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const listening = new AbortController();
    const { signal } = listening;
    const follow = () => {
      const tops = [...page.children].map((section) => (section as HTMLElement).offsetTop);
      visit.goTo(placeOnPage(window.scrollY, { tops, screen: window.innerHeight }));
    };
    window.addEventListener('scroll', follow, { passive: true, signal });
    window.addEventListener('resize', follow, { signal });
    follow();
    return () => listening.abort();
  }, [visit, pageRef]);
}
