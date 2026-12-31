import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { roomWordsIn } from './roomWords';
import TextVersion from './TextVersion';

describe.each(routing.locales)('the fitting room told in plain text in %s', (locale) => {
  const room = roomWordsIn(locale);
  // Why: the matcher reads the unbreakable spaces of French as plain ones.
  const plain = (text: string) => text.replaceAll('\u00a0', ' ');

  it('goes through the projects, then the career, then the contact', () => {
    render(<TextVersion room={room} />);

    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      ...room.projects.map(({ name }) => name),
      room.career.title,
      room.contact.title,
    ]);
  });

  it('says what each stop tells and what the avatar wears there', () => {
    const { container } = render(<TextVersion room={room} />);

    const said = [
      ...room.projects.flatMap(({ line, story, dates, stack, outfit }) => [line, story, dates, stack, outfit]),
      ...room.career.steps.flatMap(({ title, dates, text }) => [title, dates, text]),
      room.career.outfit,
      room.contact.text,
      room.contact.outfit,
    ];
    for (const words of said) expect(container).toHaveTextContent(plain(words));
  });

  it('links to the work, to the talk and to the address of Rémy, each by its own name', () => {
    render(<TextVersion room={room} />);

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
