import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LanguageProvider from '@/language/LanguageProvider';
import FittingRoomStage from './FittingRoomStage';
import { roomWordsIn } from './roomWords';

const WORDS = {
  fr: {
    title: 'Développeur',
    otherLanguage: 'English version',
    wheel: 'Relancer la roue',
    unavailable: 'Indisponible',
    room: roomWordsIn('fr'),
  },
  en: {
    title: 'Developer',
    otherLanguage: 'Version française',
    wheel: 'Spin the wheel',
    unavailable: 'Unavailable',
    room: roomWordsIn('en'),
  },
};

describe('the page of the fitting room', () => {
  const page = (
    <LanguageProvider locale="fr">
      <FittingRoomStage words={WORDS} />
    </LanguageProvider>
  );

  afterEach(() => vi.unstubAllGlobals());

  it('is a page to read in a browser too old to lay its words over the scene', () => {
    // Before Safari 17, this question about the browser has no meaning, and the answer to it is no.
    vi.stubGlobal('matchMedia', (query: string) =>
      Object.assign(new EventTarget(), { matches: !query.includes('scripting') }),
    );

    const { container } = render(page);

    expect(container.querySelector('[data-stage]')).toBeNull();
    expect(screen.getByRole('status')).toBeVisible();
    expect(screen.queryByRole('button', { name: WORDS.fr.room.weightless })).toBeNull();
  });

  it('has a button that switches the gravity of the room off', () => {
    render(page);

    expect(screen.getByRole('button', { name: WORDS.fr.room.weightless })).toBeInTheDocument();
  });

  it('leads to every stop, from its marks and from the keyboard', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    render(page);

    await user.click(screen.getByRole('button', { name: WORDS.fr.room.contact.title }));
    expect(scrollTo).toHaveBeenCalledTimes(1);

    await user.keyboard('{ArrowDown}');
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });

  it('leads back to the wheel in the language of the visitor, before anything else', () => {
    render(page);

    const [first] = screen.getAllByRole('link');
    expect(first).toHaveAccessibleName(WORDS.fr.wheel);
    expect(first).toHaveAttribute('href', '/fr');
  });

  it('opens on its title and on the first outfit', () => {
    const { container } = render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(WORDS.fr.title);
    expect(container).toHaveTextContent(WORDS.fr.room.firstOutfit);
  });

  it('changes its language in place', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('link', { name: WORDS.fr.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(WORDS.en.title);
    expect(document.title).toBe(WORDS.en.title);
    expect(screen.getByRole('heading', { name: WORDS.en.room.career.title })).toBeInTheDocument();
  });
});
