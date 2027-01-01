import { describe, expect, it } from 'vitest';
import { careerIn, EXPERIENCES } from '@/content/experiences';
import { PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { routing } from '@/i18n/routing';
import { roomWordsIn } from './roomWords';

describe('the projects of the fitting room', () => {
  it('go from the latest, each with when it was made, its stack and its outfit', () => {
    const { projects } = roomWordsIn('fr');

    expect(projects.map(({ id }) => id)).toEqual([...PROJECTS_FROM_THE_LATEST]);
    expect(projects.find(({ id }) => id === 'enigma')).toMatchObject({
      name: 'Enigma',
      dates: 'octobre 2023 - février 2024',
      stack: 'Lua',
      outfit: expect.stringContaining('Thug Club'),
    });
  });
});

describe.each(routing.locales)('the links of the projects in %s', (locale) => {
  it('lead to each one that can still be seen, each by its own words', () => {
    const links = roomWordsIn(locale).projects.map(({ link }) => link);

    expect(links.map((link) => link?.url)).toEqual([
      PROJECTS.kasten.link,
      PROJECTS['e-commerce'].link,
      undefined,
      PROJECTS['drumn-learn'].link,
      PROJECTS.enigma.link,
    ]);
    expect(new Set(links.flatMap((link) => link?.label ?? [])).size).toBe(4);
  });
});

describe.each(routing.locales)('the career in %s', (locale) => {
  const { career } = roomWordsIn(locale);

  it('tells every step from the latest, with its months', () => {
    expect(career.steps.map(({ id }) => id)).toEqual(careerIn(EXPERIENCES).map(({ id }) => id));
    for (const { dates, text } of career.steps) expect([dates, text]).not.toContain('');
  });

  it('leads to the video of the talk, and nowhere else', () => {
    expect(career.steps.flatMap(({ link }) => link?.url ?? [])).toEqual([TALK_VIDEO_URL]);
  });
});

describe.each(routing.locales)('the contact in %s', (locale) => {
  it('says from when Rémy is available', () => {
    const { text } = roomWordsIn(locale, '2099-03-01').contact;

    expect(text).toMatch(/2099/);
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it('says that Rémy is available now, once the day has come', () => {
    expect(roomWordsIn(locale, '2020-01-01').contact.text).not.toMatch(/\d{4}|\{\w+\}/);
  });
});

it.each(routing.locales)('names the button of the music for what it does, in %s', (locale) => {
  const { play, stop } = roomWordsIn(locale).music;

  expect(play).not.toBe(stop);
});
