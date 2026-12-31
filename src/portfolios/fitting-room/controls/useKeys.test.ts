import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { createTour } from '../tour';
import { useKeys } from './useKeys';

/** The keys of a page that scrolls where it is asked to, at once. */
function followAskedScrolls() {
  const tour = createTour();
  const asked: number[] = [];
  tour.onScrollRequest((scroll) => {
    asked.push(scroll);
    tour.followScroll(scroll);
  });
  renderHook(() => useKeys(tour));
  return asked;
}

describe('the keys of the fitting room', () => {
  afterEach(() => document.body.replaceChildren());

  it('go from stop to stop, down or to the right for what comes next', async () => {
    const asked = followAskedScrolls();

    await userEvent.setup().keyboard('{ArrowDown}{ArrowRight}{ArrowUp}{ArrowLeft}');

    expect(asked).toEqual([1, 2, 1, 0]);
  });

  it('leave the arrows to words that are too long for the screen, for who reads them', async () => {
    const asked = followAskedScrolls();
    document.body.innerHTML = '<section data-in-view tabindex="0">A long career</section>';
    const words = document.querySelector('section')!;
    words.focus();

    // jsdom lays nothing out.
    Object.defineProperty(words, 'scrollHeight', { value: 900, configurable: true });
    await userEvent.setup().keyboard('{ArrowDown}');
    expect(asked).toEqual([]);

    Object.defineProperty(words, 'scrollHeight', { value: 0 });
    await userEvent.setup().keyboard('{ArrowDown}');
    expect(asked).toEqual([1]);
  });
});
