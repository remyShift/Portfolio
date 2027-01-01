import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ShuffledText from './ShuffledText';

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => vi.useRealTimers());

const shown = (button: HTMLElement) => button.querySelector('[aria-hidden]')?.textContent;

it('shuffles under the pointer, settles, and keeps its name all along', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(
    <button type="button">
      <ShuffledText text="Contact" />
    </button>,
  );
  const button = screen.getByRole('button', { name: 'Contact' });
  expect(shown(button)).toBeUndefined();

  await user.hover(button);
  expect(shown(button)).toHaveLength('Contact'.length);
  expect(button).toHaveAccessibleName('Contact');

  act(() => vi.advanceTimersByTime(1000));
  expect(shown(button)).toBeUndefined();
});

it('shows its new name at once when it changes under the pointer', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const buttonSaying = (text: string) => (
    <button type="button">
      <ShuffledText text={text} />
    </button>
  );
  const { rerender } = render(buttonSaying('Mettre le son'));
  await user.hover(screen.getByRole('button'));

  rerender(buttonSaying('Couper le son'));

  const button = screen.getByRole('button', { name: 'Couper le son' });
  expect(shown(button)).toBeUndefined();
});

it('stays still for who prefers less motion', async () => {
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), { matches: query.includes('reduced-motion') }),
  );
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(
    <button type="button">
      <ShuffledText text="Contact" />
    </button>,
  );

  await user.hover(screen.getByRole('button'));

  expect(shown(screen.getByRole('button'))).toBeUndefined();
  vi.unstubAllGlobals();
});
