import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import LanguageProvider from '@/language/LanguageProvider';
import { EMAIL_ADDRESS } from '@/content/facts';
import { isPageDrawn } from '@/scene/pageArrival';
import PendulumPage from './PendulumPage';
import { pendulumWordsIn } from './pendulumWords';

const WORDS = {
  fr: {
    title: 'Rémy, développeur',
    otherLanguage: 'English version',
    wheel: 'La roue',
    pendulum: pendulumWordsIn('fr'),
  },
  en: {
    title: 'Rémy, developer',
    otherLanguage: 'Version française',
    wheel: 'The wheel',
    pendulum: pendulumWordsIn('en'),
  },
};
// Why: the matchers read the unbreakable spaces of French as plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

describe('the page of the pendulum', () => {
  const page = (
    <LanguageProvider locale="fr">
      <PendulumPage words={WORDS} />
    </LanguageProvider>
  );

  it('says who Rémy is, then asks each question in the order of the page', () => {
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(WORDS.fr.title);
    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual(
      WORDS.fr.pendulum.exchanges.map(({ question }) => question),
    );
  });

  it('answers each one with its proof and what the client gains', () => {
    const { container } = render(page);

    const said = WORDS.fr.pendulum.exchanges.flatMap(({ answer, proof, points }) => [
      answer,
      proof,
      ...points.flatMap(({ title, text }) => [title, text]),
    ]);
    for (const words of said) expect(container).toHaveTextContent(plain(words));
  });

  it('leads back to the wheel, then to what can be seen, and at last to the address of Rémy', () => {
    render(page);

    const seen = WORDS.fr.pendulum.exchanges.flatMap(({ link }) => link?.url ?? []);
    const addresses = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(addresses).toEqual(['/fr', '/en/pendulum', ...seen]);
    expect(screen.getByRole('link', { name: EMAIL_ADDRESS })).toBeVisible();
  });

  it('shows the projects behind its answers', () => {
    render(page);

    const shown = WORDS.fr.pendulum.exchanges.flatMap(({ picture }) => (picture ? plain(picture.shows) : []));
    expect(screen.getAllByRole('img').map((picture) => picture.getAttribute('alt'))).toEqual(shown);
  });

  it('calls the visitor with the four needs beside', () => {
    const { container } = render(page);

    const { call, hooks } = WORDS.fr.pendulum.home;
    for (const words of [call, ...hooks]) expect(container).toHaveTextContent(plain(words));
  });

  it('names Volvic, who watches the tile, before the first question', () => {
    render(page);

    const [question] = screen.getAllByRole('heading', { level: 2 });
    const following = screen.getByText(/^Volvic, mon chat/).compareDocumentPosition(question ?? document.body);
    expect(following).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('changes its language in place, down to the title of the tab', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('link', { name: WORDS.fr.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(WORDS.en.title);
    expect(document.title).toBe(WORDS.en.title);
  });

  it('writes the other language in short for a narrow screen, with its whole name for a screen reader', () => {
    render(page);

    expect(screen.getByRole('link', { name: WORDS.fr.otherLanguage })).toContainElement(screen.getByText('EN'));
  });

  it('takes the keyboard to the answer that is chosen in the menu', async () => {
    // Why: jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
    const user = userEvent.setup();
    render(page);
    const chosen = WORDS.fr.pendulum.exchanges[4];
    await user.click(screen.getByRole('button', { name: 'Questions' }));
    await user.click(screen.getByRole('button', { name: chosen?.question ?? '' }));

    expect(screen.getByRole('heading', { name: chosen?.answer ?? '' })).toHaveFocus();
  });

  it('swings wide on a screen that is wide, from its first move', () => {
    vi.useFakeTimers();
    const { container } = render(page);
    const rope = container.querySelector<HTMLElement>('[data-rope]');
    const angles = Array.from({ length: 60 }, () => {
      act(() => vi.advanceTimersByTime(16));
      return Number.parseFloat(rope?.style.transform.slice('rotate('.length) ?? '');
    });
    vi.useRealTimers();

    expect(Math.max(...angles)).toBeGreaterThan(1.1);
  });

  it('says that it is drawn, for the wheel to leave', async () => {
    render(page);

    await vi.waitFor(() => expect(isPageDrawn.get()).toBe(true));
  });
});
