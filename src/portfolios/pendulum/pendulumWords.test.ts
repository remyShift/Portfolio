import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS, KICKSFOLIO_SCREENSHOT, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { pendulumWordsIn } from './pendulumWords';
import { QUESTIONS } from './questions';

describe.each(routing.locales)('what the pendulum says in %s', (locale) => {
  it('answers each question, in the order of the page, with three things the client gains', () => {
    const { exchanges } = pendulumWordsIn(locale);

    expect(exchanges.map(({ id }) => id)).toEqual(QUESTIONS);
    for (const { question, answer, proof, points } of exchanges) {
      expect(question).toMatch(/\?$/);
      expect(answer).toMatch(/\.$/);
      expect(proof).not.toBe('');
      expect(points).toHaveLength(3);
    }
  });

  it('leads to what can be seen of an answer, and at last to the address of Rémy', () => {
    const links = pendulumWordsIn(locale).exchanges.map(({ link }) => link);

    expect(links.map((link) => link?.url ?? null)).toEqual([
      PROJECTS['e-commerce'].link,
      null,
      PROJECTS.kasten.link,
      TALK_VIDEO_URL,
      null,
      `mailto:${EMAIL_ADDRESS}`,
    ]);
    expect(links.at(-1)?.label).toBe(EMAIL_ADDRESS);
  });

  it('shows the project behind an answer, and says what the picture shows', () => {
    const pictures = pendulumWordsIn(locale).exchanges.map(({ picture }) => picture);

    expect(pictures.map((picture) => picture?.file ?? null)).toEqual([
      PROJECTS['e-commerce'].image,
      KICKSFOLIO_SCREENSHOT,
      PROJECTS.kasten.image,
      null,
      null,
      null,
    ]);
    for (const picture of pictures) expect(picture?.shows).not.toBe('');
  });

  it('says from which day Rémy is free, then now once that day has come', () => {
    const answerFrom = (day: string) => pendulumWordsIn(locale, day).exchanges.at(-1)?.answer;

    expect(answerFrom('2099-03-01')).toMatch(/2099/);
    expect(answerFrom('2020-01-01')).not.toMatch(/\d|\{/);
  });

  it('calls the visitor on the home page, with four needs that take turns', () => {
    const { home } = pendulumWordsIn(locale);

    expect(home.call).toMatch(/Rémy\.$/);
    expect(home.hooks).toHaveLength(4);
  });
});

describe('the marks of French', () => {
  it('stay with the word before them, so that no line starts with one', () => {
    const { home, exchanges } = pendulumWordsIn('fr');

    expect(JSON.stringify({ home, exchanges })).not.toMatch(/ [:;?!»]/);
    expect(home.hooks[0]).toContain('\u00a0?');
  });
});
