import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { EMAIL_ADDRESS } from '@/content/facts';
import LanguageProvider from '@/language/LanguageProvider';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import ReelStage from './ReelStage';
import { reelWordsIn } from './reelWords';

const DAY = { today: '2027-01-01' };
const WORDS = {
  fr: { ...fr.reel, wheel: fr.wheel.link, reel: reelWordsIn('fr', DAY) },
  en: { ...en.reel, wheel: en.wheel.link, reel: reelWordsIn('en', DAY) },
};
const { reel } = WORDS.fr;
const { frames, controls } = reel;
// Why: the matcher reads the unbreakable spaces of French as plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

// Why: jsdom has no WebGL. ReelStageWithoutWebGL.test.tsx has the real scene, and what the page does without it.
vi.mock('./scene/ReelScene', () => ({ default: () => null }));

// Why: jsdom has no modal dialogs, and does not scroll.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
});

/** The page of the reel, on a screen 1000 pixels high that scrolls where it is told. */
function open() {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.dataset.page === undefined ? 1000 : frames.length * 1000;
  });
  vi.spyOn(window, 'scrollTo').mockImplementation((to) => {
    Object.defineProperty(window, 'scrollY', { value: (to as ScrollToOptions).top, configurable: true });
    act(() => void window.dispatchEvent(new Event('scroll')));
  });
  window.scrollTo({ top: 0 });
  render(
    <LanguageProvider locale="fr">
      <ReelStage words={WORDS} />
    </LanguageProvider>,
  );
  return userEvent.setup();
}

describe('the page of the reel', () => {
  it('leads back to the wheel before anything else, and has one title', () => {
    open();

    const [first] = screen.getAllByRole('link');
    expect(first).toHaveAccessibleName(fr.wheel.link);
    expect(first).toHaveAttribute('href', '/fr');
    expect(screen.getAllByRole('heading', { level: 1 }).map(({ textContent }) => textContent)).toEqual([fr.reel.title]);
  });

  it('tells every frame in plain text, from the latest to the first', () => {
    open();

    const told = screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => plain(textContent));
    expect(told).toEqual(frames.slice(1).map(({ title }) => plain(title)));
    expect(screen.getByRole('link', { name: EMAIL_ADDRESS })).toHaveAttribute('href', `mailto:${EMAIL_ADDRESS}`);
  });

  it('names Volvic, the cat who sleeps on the reel, in its text and beside him at the start', () => {
    open();

    expect(screen.getByTestId('caption')).toHaveTextContent(reel.volvic);
    expect(screen.getAllByText(reel.volvic)).toHaveLength(2);
  });

  it('has nothing in its menu but the wheel, the contact and the other language', async () => {
    const user = open();
    const menu = within(screen.getByRole('navigation'));
    expect(menu.getAllByRole('link')).toHaveLength(2);
    expect(menu.getAllByRole('button')).toEqual([menu.getByRole('button', { name: controls.contact })]);

    await user.click(menu.getByRole('button', { name: controls.contact }));

    expect(plain(screen.getByTestId('caption').textContent)).toContain('Fin de la bande.');
  });

  it('shows the date of the frame in view', async () => {
    const user = open();
    expect(screen.getByTestId('date')).toHaveTextContent('janvier2027');

    await user.click(screen.getByRole('button', { name: controls.contact }));

    expect(screen.getByTestId('date')).toHaveTextContent('septembre2020');
  });

  it('tells the story of the frame in view, and closes it', async () => {
    const user = open();
    await user.keyboard('{ArrowDown}');

    await user.click(screen.getByRole('button', { name: `${controls.open} (Kasten)` }));
    const sheet = screen.getByRole('dialog', { name: 'Kasten' });
    expect(within(sheet).getByRole('link')).toHaveAttribute('href', 'https://github.com/remyShift/kasten');

    await user.click(within(sheet).getByRole('button', { name: controls.close }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has a button that lets the film run by itself, stops it, then brings it back to today', async () => {
    const user = open();

    await user.click(screen.getByRole('button', { name: controls.rewind }));
    await user.click(screen.getByRole('button', { name: controls.pause }));
    expect(screen.getByRole('button', { name: controls.rewind })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: controls.contact }));
    expect(screen.getByRole('button', { name: controls.today })).toBeInTheDocument();
  });

  it('stops the film as soon as the page is scrolled by hand', async () => {
    const user = open();
    await user.click(screen.getByRole('button', { name: controls.rewind }));

    act(() => void window.dispatchEvent(new Event('wheel')));

    expect(screen.getByRole('button', { name: controls.rewind })).toBeInTheDocument();
  });

  it('stops with the space bar on a link, which scrolls the page and does not press it', async () => {
    const user = open();
    await user.click(screen.getByRole('button', { name: controls.rewind }));

    act(() => screen.getByRole('link', { name: fr.wheel.link }).focus());
    await user.keyboard(' ');

    expect(screen.getByRole('button', { name: controls.rewind })).toBeInTheDocument();
  });

  it('goes along the film with the arrows', async () => {
    const user = open();

    await user.keyboard('{ArrowDown}');

    expect(plain(screen.getByTestId('caption').textContent)).toContain(plain(frames[1]!.title));
  });
});
