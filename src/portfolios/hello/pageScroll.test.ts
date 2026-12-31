import { describe, expect, it } from 'vitest';
import { placeOnPage } from './pageScroll';

const SCREEN = 800;
// The second section is longer than the screen.
const PAGE = { tops: [0, 800, 2000], screen: SCREEN };

describe('the place of the visitor among the sections of the page', () => {
  it('goes from a section to the next as the next one comes up the screen', () => {
    expect(placeOnPage(0, PAGE)).toBe(0);
    expect(placeOnPage(200, PAGE)).toBe(0.25);
    expect(placeOnPage(800, PAGE)).toBe(1);
  });

  it('waits in a section longer than the screen, until the next one shows', () => {
    expect(placeOnPage(1100, PAGE)).toBe(1);
    expect(placeOnPage(1600, PAGE)).toBe(1.5);
  });
});
