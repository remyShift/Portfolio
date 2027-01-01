import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { createWordsOnScreen } from './controls/wordsOnScreen';
import { roomWordsIn } from './roomWords';
import { STOP_LINE } from './stops';
import TextVersion from './TextVersion';
import { createTour } from './tour';

const TITLE = 'Développeur';

describe.each(routing.locales)('the fitting room told in plain text in %s', (locale) => {
  const room = roomWordsIn(locale);
  // Why: the matcher reads the unbreakable spaces of French as plain ones.
  const plain = (text: string) => text.replaceAll('\u00a0', ' ');

  it('goes through the projects, then the career, then the contact', () => {
    render(<TextVersion room={room} title={TITLE} tour={createTour()} wordsOnScreen={createWordsOnScreen()} />);

    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      ...room.projects.map(({ name }) => name),
      room.career.title,
      room.contact.title,
    ]);
  });

  it('says what each stop tells and what the avatar wears there', () => {
    const { container } = render(
      <TextVersion room={room} title={TITLE} tour={createTour()} wordsOnScreen={createWordsOnScreen()} />,
    );

    const said = [
      ...room.projects.flatMap(({ line, story, dates, stack, outfit }) => [line, story, dates, stack, outfit]),
      ...room.career.steps.flatMap(({ title, dates, text }) => [title, dates, text]),
      room.career.outfit,
      room.contact.text,
      room.contact.outfit,
    ];
    for (const words of said) expect(container).toHaveTextContent(plain(words));
  });

  it('opens on who he is, without a word on his first outfit', () => {
    render(<TextVersion room={room} title={TITLE} tour={createTour()} wordsOnScreen={createWordsOnScreen()} />);

    const opening = screen.getByRole('heading', { level: 1 }).closest('section');

    expect(opening?.textContent).toBe(`${TITLE}${room.scroll}`);
  });

  it('links to the work, to the talk and to the address of Rémy, each by its own name', () => {
    render(<TextVersion room={room} title={TITLE} tour={createTour()} wordsOnScreen={createWordsOnScreen()} />);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      PROJECTS.kasten.link,
      PROJECTS['e-commerce'].link,
      PROJECTS['drumn-learn'].link,
      PROJECTS.enigma.link,
      TALK_VIDEO_URL,
      `mailto:${EMAIL_ADDRESS}`,
    ]);
    expect(new Set(links.map(({ textContent }) => textContent)).size).toBe(links.length);
  });
});

describe('the words over the avatar', () => {
  const room = roomWordsIn('fr');

  it('are those of the stop in view', () => {
    const tour = createTour();
    render(<TextVersion room={room} title={TITLE} tour={tour} wordsOnScreen={createWordsOnScreen()} />);

    act(() => tour.followScroll(STOP_LINE.scrollTo('kasten')));

    const inView = document.querySelectorAll('[data-in-view]');
    expect([...inView].map((look) => look.querySelector('h1, h2')?.textContent)).toEqual(['Kasten']);
  });

  it('come into view with the Tab key, which never lands on a link that nobody sees', async () => {
    const user = userEvent.setup();
    const tour = createTour();
    const askToScroll = vi.fn();
    tour.onScrollRequest(askToScroll);
    render(<TextVersion room={room} title={TITLE} tour={tour} wordsOnScreen={createWordsOnScreen()} />);

    await user.tab();

    expect(screen.getByRole('link', { name: 'Voir le code de Kasten' })).toHaveFocus();
    expect(askToScroll).toHaveBeenCalledWith(STOP_LINE.scrollTo('kasten'));
  });

  // Why: a list that scrolls by itself holds the page back, and a phone took long to go from the career to the contact.
  it('keep the career short on a phone, where a step tells more once it is pressed, one at a time', async () => {
    const user = userEvent.setup();
    render(<TextVersion room={room} title={TITLE} tour={createTour()} wordsOnScreen={createWordsOnScreen()} />);
    const [first, second] = room.career.steps.map(({ title }) =>
      screen.getByRole('button', { name: title.replaceAll('\u00a0', ' ') }),
    );
    expect(first).toHaveAttribute('aria-expanded', 'false');

    await user.click(first!);
    expect(first).toHaveAttribute('aria-expanded', 'true');

    await user.click(second!);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'true');

    await user.click(second!);
    expect(second).toHaveAttribute('aria-expanded', 'false');
  });
});
