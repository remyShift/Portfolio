import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { scrollToStop } from '../pageScroll';
import { LAST_STOP } from '../questions';
import { createSwing } from '../swing';
import { useKeys } from './useKeys';

describe('the keys of the pendulum', () => {
  it('go from stop to stop, down or to the right for what comes next', async () => {
    const swing = createSwing(LAST_STOP);
    const asked: number[] = [];
    // On a page that scrolls where it is asked to, at once.
    swing.onScrollRequest((scroll) => {
      asked.push(scroll);
      swing.followScroll(scroll);
    });
    renderHook(() => useKeys(swing));

    await userEvent.setup().keyboard('{ArrowDown}{ArrowRight}{ArrowUp}{ArrowLeft}');

    expect(asked).toEqual([1, 2, 1, 0].map(scrollToStop));
  });

  it('leave the arrows to the menu that is open', async () => {
    const swing = createSwing(LAST_STOP);
    const asked: number[] = [];
    swing.onScrollRequest((scroll) => asked.push(scroll));
    renderHook(() => useKeys(swing));
    document.body.innerHTML = '<dialog open><button>Close</button></dialog>';
    // As after a press on an empty part of the menu, which takes the focus out of it.

    await userEvent.setup().keyboard('{ArrowDown}');

    expect(asked).toEqual([]);
  });

  it.each([
    { where: 'at its top', scrollTop: 0, stop: 2, keys: '{ArrowDown}', moves: 0 },
    { where: 'at its end', scrollTop: 100, stop: 2, keys: '{ArrowDown}', moves: 1 },
    { where: 'at its end', scrollTop: 100, stop: 2, keys: '{ArrowUp}', moves: 0 },
    { where: 'at its top', scrollTop: 0, stop: 2, keys: '{ArrowRight}', moves: 1 },
    { where: 'behind its question', scrollTop: 0, stop: 1, keys: '{ArrowDown}', moves: 1 },
    { where: 'behind the next question', scrollTop: 0, stop: 3, keys: '{ArrowDown}', moves: 1 },
  ])('$keys in an answer higher than the screen, $where: $moves stop further', async ({ keys, moves, ...answer }) => {
    const swing = createSwing(LAST_STOP);
    swing.startAt(scrollToStop(answer.stop));
    const asked: number[] = [];
    swing.onScrollRequest((scroll) => asked.push(scroll));
    renderHook(() => useKeys(swing));
    focusTallAnswer(answer);

    await userEvent.setup().keyboard(keys);

    expect(asked).toHaveLength(moves);
  });
});

/** Why the sizes are written: jsdom lays nothing out. */
function focusTallAnswer({ scrollTop }: { scrollTop: number }): void {
  document.body.innerHTML = `
    <div data-side="2">
      <div data-upright><div style="overflow-y: auto"><h3 tabindex="-1">Yes.</h3></div></div>
    </div>`;
  const heading = document.querySelector('h3');
  Object.defineProperties(heading?.parentElement, {
    scrollHeight: { value: 900 },
    clientHeight: { value: 800 },
    scrollTop: { value: scrollTop },
  });
  heading?.focus();
}
