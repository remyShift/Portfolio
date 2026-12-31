import { partOf } from '@/scene/opening';

/** Everything in pixels. */
export interface Page {
  /** Where each section starts, from the first one. */
  tops: readonly number[];
  /** How high the screen is. */
  screen: number;
}

/** Which section is in view, and how far the next one has come up the screen: 1.25 is a quarter of the way from the second to the third. */
export function placeOnPage(scrolled: number, { tops, screen }: Page): number {
  return tops.slice(1).reduce((place, top) => place + partOf(scrolled, { from: top - screen, to: top }), 0);
}
