import { describe, expect, it } from 'vitest';
import { careerIn, EXPERIENCES } from '@/content/experiences';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { routing } from '@/i18n/routing';
import { giantWordsIn } from './giantWords';

describe.each(routing.locales)('the jacket of the giant in %s', (locale) => {
  const { tags } = giantWordsIn(locale).jacket;

  it('holds a tag for each project, the latest first, with its picture and its link', () => {
    expect(tags.map(({ project }) => project)).toEqual(PROJECTS_FROM_THE_LATEST);
    expect(tags.map(({ link }) => link?.url)).toEqual(PROJECTS_FROM_THE_LATEST.map((id) => PROJECTS[id].link));
    expect(tags.map(({ image }) => image)).toEqual(PROJECTS_FROM_THE_LATEST.map((id) => PROJECTS[id].image));
  });
});

describe.each(routing.locales)('the jeans of the giant in %s', (locale) => {
  const { patches } = giantWordsIn(locale).jeans;

  it('wear a patch for each step of the career, the latest first', () => {
    expect(patches.map(({ id }) => id)).toEqual(careerIn(EXPERIENCES).map(({ id }) => id));
  });

  it('tell each step at length, for who opens its patch', () => {
    const steps = careerIn(EXPERIENCES);

    expect(patches.map(({ story }) => story.length > 0)).toEqual(steps.map(() => true));
    expect(patches.some(({ story, text }) => story.length > text.length)).toBe(true);
  });

  it('lead to the video of the talk, and nowhere else', () => {
    expect(patches.flatMap(({ link }) => link?.url ?? [])).toEqual([TALK_VIDEO_URL]);
  });
});

it('says the months of a project on its tag', () => {
  const drums = giantWordsIn('fr').jacket.tags.find(({ project }) => project === 'drumn-learn');

  expect(drums?.months).toBe('octobre - décembre 2024');
});

it('says the months of a step on its patch', () => {
  const wagon = giantWordsIn('fr').jeans.patches.find(({ id }) => id === 'le-wagon');

  expect(wagon?.months).toBe('octobre - décembre 2024');
});

describe.each(routing.locales)('the shoes of the giant in %s', (locale) => {
  it('say from when Rémy is available, and where to write', () => {
    const { text } = giantWordsIn(locale, '2099-03-01').sneakers;

    expect(text).toMatch(/2099/);
    expect(text).toContain(EMAIL_ADDRESS);
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it('say that Rémy is available now, once the day has come', () => {
    expect(giantWordsIn(locale, '2020-01-01').sneakers.text).not.toMatch(/\d{4}|\{\w+\}/);
  });
});
