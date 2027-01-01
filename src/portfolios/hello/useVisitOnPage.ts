import { type RefObject, useLayoutEffect } from 'react';
import { placeOnPage } from './pageScroll';
import { presenceOf } from './presence';
import type { Visit } from './visit';

/** The line follows the page: each child of the page is a section, with its drawing. Its words leave before the line changes. */
export function useVisitOnPage(visit: Visit, pageRef: RefObject<HTMLElement | null>) {
  // Why: before the first image, or a page that opens further down would show its start for an instant.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const listening = new AbortController();
    const { signal } = listening;
    const follow = () => {
      const sections = [...page.children] as HTMLElement[];
      const tops = sections.map(({ offsetTop }) => offsetTop);
      const place = placeOnPage(window.scrollY, { tops, screen: window.innerHeight });
      visit.goTo(place);
      sections.forEach((section, index) => show(section, presenceOf(index, place)));
    };
    window.addEventListener('scroll', follow, { passive: true, signal });
    window.addEventListener('resize', follow, { signal });
    follow();
    return () => listening.abort();
  }, [visit, pageRef]);
}

/** The style sheet says what it does to the words, where they stand in front of the line. */
function show(section: HTMLElement, presence: number) {
  section.style.setProperty('--presence', String(presence));
  section.toggleAttribute('data-away', presence === 0);
}
