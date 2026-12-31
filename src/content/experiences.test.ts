import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/routing';
import { type Portfolio, PORTFOLIOS } from '@/lib/portfolioChoice';
import {
  careerIn,
  type Experience,
  EXPERIENCES,
  fromTheLatest,
  periodOfExperience,
  readExperience,
  wordsOf,
} from './experiences';

const experienceFrom = (from: Experience['from'], id: string = from): Experience => ({
  id,
  from,
  fr: { title: 'Un poste', text: 'Ce que j’y ai fait.' },
  en: { title: 'A job', text: 'What I did there.' },
});

describe('the order of the experiences', () => {
  it('is from the latest to the first, wherever each one is written in the file', () => {
    const written = [experienceFrom('2020-09'), experienceFrom('2028-02'), experienceFrom('2025-01')];

    expect(fromTheLatest(written).map(({ id }) => id)).toEqual(['2028-02', '2025-01', '2020-09']);
  });
});

describe('the words of an experience', () => {
  it('are the shared ones in a portfolio that has none of its own', () => {
    expect(wordsOf(experienceFrom('2028-02'), { locale: 'en', portfolio: 'shift24' })).toEqual({
      title: 'A job',
      text: 'What I did there.',
      story: 'What I did there.',
    });
  });

  it('are those of the portfolio where it has some, and the shared ones for the rest', () => {
    const experience = {
      ...experienceFrom('2028-02'),
      variants: { sneakers: { fr: { text: 'Son histoire est dans sa boîte.' } } },
    };

    expect(wordsOf(experience, { locale: 'fr', portfolio: 'sneakers' })).toEqual({
      title: 'Un poste',
      text: 'Son histoire est dans sa boîte.',
      story: 'Son histoire est dans sa boîte.',
    });
  });

  it('tell its story in the short text when nothing longer is written', () => {
    expect(wordsOf(experienceFrom('2028-02'), { locale: 'en', portfolio: 'gameboy' }).story).toBe('What I did there.');
  });

  it('tell the story of the portfolio, or the shared one', () => {
    const shared = experienceFrom('2028-02');
    const experience = {
      ...shared,
      fr: { ...shared.fr, story: 'Toute l’histoire.' },
      variants: { gameboy: { fr: { story: 'La suite est dans la cartouche.' } } },
    };

    expect(wordsOf(experience, { locale: 'fr', portfolio: 'gameboy' }).story).toBe('La suite est dans la cartouche.');
    expect(wordsOf(experience, { locale: 'fr', portfolio: 'shift24' }).story).toBe('Toute l’histoire.');
  });

  it('are the shared ones where the form left a field empty', () => {
    const experience = {
      ...experienceFrom('2028-02'),
      variants: { sneakers: { fr: { title: '', text: ' ' } } },
    };

    expect(wordsOf(experience, { locale: 'fr', portfolio: 'sneakers' })).toMatchObject(experience.fr);
  });
});

describe('the career', () => {
  it('leaves out Kasten and KicksFolio, which are told as projects', () => {
    const written = ['kasten', 'a-new-job', 'kicksfolio'].map((id) => experienceFrom('2028-02', id));

    expect(careerIn(written).map(({ id }) => id)).toEqual(['a-new-job']);
  });
});

describe('the months of an experience', () => {
  it('are written with the year last, and read with the year first, so that they sort', () => {
    const written = { ...experienceFrom('09-2020'), until: '06-2022' };

    expect(readExperience(written)).toEqual({ ...written, from: '2020-09', until: '2022-06' });
  });
});

describe('the period of an experience', () => {
  it('has no end when the form left it empty', () => {
    expect(periodOfExperience({ ...experienceFrom('2028-02'), until: '' })).toEqual({ from: '2028-02' });
  });
});

// Why: what fits under the gauge of the pile and on the ticket of the shop, on a phone, almost without scrolling.
const LONGEST_TEXT: Partial<Record<Portfolio, number>> = { sneakers: 160, shift24: 165 };
const MONTH = /^20\d\d-(0[1-9]|1[0-2])$/;
const DATE_OR_LINK = /\b(19|20)\d\d\b|https?:|@/;

describe('the file of the experiences', () => {
  it('names each one once', () => {
    const ids = EXPERIENCES.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  // Why: the gauge of the pile starts in January 2020, and every portfolio starts with this step.
  it('starts with Maximo: nothing has its place before', () => {
    expect(fromTheLatest(EXPERIENCES).at(-1)?.id).toBe('maximo');
  });

  it.each(EXPERIENCES)('writes the months of $id as 05-2026, the first one before the last', (experience) => {
    const { from, until = from } = periodOfExperience(experience);

    expect(from).toMatch(MONTH);
    expect(until).toMatch(MONTH);
    expect(until >= from).toBe(true);
  });

  it.each(EXPERIENCES)('tells the long story of $id in both languages or in none', ({ fr, en, variants = {} }) => {
    for (const words of [{ fr, en }, ...Object.values(variants)]) {
      expect(Boolean(words.en?.story?.trim())).toBe(Boolean(words.fr?.story?.trim()));
    }
  });

  const readings = careerIn(EXPERIENCES).flatMap((experience) =>
    PORTFOLIOS.flatMap((portfolio) =>
      routing.locales.map((locale) => ({ id: experience.id, portfolio, locale, experience })),
    ),
  );

  it.each(readings)('tells $id in $portfolio, in $locale, without a date or a link', (reading) => {
    const { title, text } = wordsOf(reading.experience, reading);

    expect(title).toBeTruthy();
    expect(text).toBeTruthy();
    expect(`${title} ${text}`).not.toMatch(DATE_OR_LINK);
    expect(text.length, text).toBeLessThanOrEqual(LONGEST_TEXT[reading.portfolio] ?? Infinity);
  });
});
