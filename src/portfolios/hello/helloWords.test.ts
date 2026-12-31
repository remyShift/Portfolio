import { describe, expect, it } from 'vitest';
import { careerIn, EXPERIENCES } from '@/content/experiences';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { routing } from '@/i18n/routing';
import { helloWordsIn } from './helloWords';

describe.each(routing.locales)('the projects that the line draws in %s', (locale) => {
  const { projects } = helloWordsIn(locale);

  it('come one by one, the latest first, each with its picture and its link', () => {
    expect(projects.map(({ project }) => project)).toEqual(PROJECTS_FROM_THE_LATEST);
    expect(projects.map(({ image }) => image)).toEqual(PROJECTS_FROM_THE_LATEST.map((id) => PROJECTS[id].image));
    expect(projects.map(({ link }) => link?.url)).toEqual(PROJECTS_FROM_THE_LATEST.map((id) => PROJECTS[id].link));
  });
});

describe.each(routing.locales)('the stairs of the career in %s', (locale) => {
  it('climb from the first step to the latest', () => {
    const { steps } = helloWordsIn(locale).stairs;

    expect(steps.map(({ id }) => id)).toEqual(
      careerIn(EXPERIENCES)
        .toReversed()
        .map(({ id }) => id),
    );
  });

  it('lead to the video of the talk, and nowhere else', () => {
    const { steps } = helloWordsIn(locale).stairs;

    expect(steps.flatMap(({ link }) => link?.url ?? [])).toEqual([TALK_VIDEO_URL]);
  });
});

describe.each(routing.locales)('the goodbye in %s', (locale) => {
  it('says from when Rémy is available, and where to write', () => {
    const { text } = helloWordsIn(locale, '2099-03-01').goodbye;

    expect(text).toMatch(/2099/);
    expect(text).toContain(EMAIL_ADDRESS);
    expect(text).not.toMatch(/\{\w+\}/);
  });
});
