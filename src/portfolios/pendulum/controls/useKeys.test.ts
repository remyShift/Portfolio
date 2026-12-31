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
});
