import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { helloWordsIn } from '../helloWords';
import SectionMenu from './SectionMenu';

const { menu: words } = helloWordsIn('en');
const PLACES = [
  { id: 'first', name: 'First' },
  { id: 'second', name: 'Second' },
];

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

describe('the menu of the greeting', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    { wish: 'less motion', isReduced: true, behavior: 'auto' },
    { wish: 'nothing special', isReduced: false, behavior: 'smooth' },
  ])('takes the page there with $behavior for who asks for $wish', async ({ isReduced, behavior }) => {
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: isReduced }));
    const user = userEvent.setup();
    render(
      <>
        <SectionMenu words={words} places={PLACES} />
        <section id="first" aria-label="First" tabIndex={-1} />
      </>,
    );
    const first = screen.getByRole('region', { name: 'First' });
    first.scrollIntoView = vi.fn();

    await user.click(screen.getByRole('button', { name: words.open }));
    await user.click(screen.getByRole('link', { name: 'First' }));

    expect(first.scrollIntoView).toHaveBeenCalledWith({ behavior });
  });

  it('lists the sections, then closes and leads to the one that is picked', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SectionMenu words={words} places={PLACES} />
        <section id="second" aria-label="Second" tabIndex={-1} />
      </>,
    );
    const second = screen.getByRole('region', { name: 'Second' });
    second.scrollIntoView = vi.fn();

    await user.click(screen.getByRole('button', { name: words.open }));
    const menu = within(screen.getByRole('dialog', { name: words.title }));
    expect(menu.getAllByRole('link').map(({ textContent }) => textContent)).toEqual(['First', 'Second']);
    await user.click(menu.getByRole('link', { name: 'Second' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(second.scrollIntoView).toHaveBeenCalledOnce();
    expect(second).toHaveFocus();
  });
});
