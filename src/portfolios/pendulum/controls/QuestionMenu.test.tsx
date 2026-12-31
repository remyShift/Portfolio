import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { scrollToStop } from '../pageScroll';
import { pendulumWordsIn } from '../pendulumWords';
import { LAST_STOP } from '../questions';
import { createSwing } from '../swing';
import QuestionMenu from './QuestionMenu';

const WORDS = pendulumWordsIn('en');

// Why: jsdom has no modal dialogs. What the browser does with them, the focus and the Escape key, is checked by hand.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
});

describe('the menu of the questions', () => {
  it('lists every question, goes to the answer of the one that is pressed, and closes', async () => {
    const user = userEvent.setup();
    const swing = createSwing(LAST_STOP);
    const asked: number[] = [];
    swing.onScrollRequest((scroll) => asked.push(scroll));
    render(<QuestionMenu words={WORDS} swing={swing} />);
    await user.click(screen.getByRole('button', { name: WORDS.controls.open }));
    const menu = screen.getByRole('dialog', { name: WORDS.controls.title });

    expect(
      within(menu)
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toEqual(WORDS.exchanges.map(({ question }) => question));

    await user.click(within(menu).getByRole('button', { name: WORDS.exchanges[2]?.question ?? '' }));
    expect(asked).toEqual([scrollToStop(6)]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
