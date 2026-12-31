import type { Locale } from '@/types/locale';
import type { Portfolio } from '@/lib/portfolioChoice';
import experiences from './experiences.json';
import type { Period } from './facts';

interface ExperienceWords {
  title: string;
  /** In one or two sentences. */
  text: string;
  /** The same, told at length. The text stands for it when there is none. */
  story?: string;
}

/** A step of the career. */
export interface Experience extends Period, Record<Locale, ExperienceWords> {
  id: string;
  /** What a portfolio says in its own words. */
  variants?: Partial<Record<Portfolio, Partial<Record<Locale, Partial<ExperienceWords>>>>>;
}

/** The only place where the dates and the words of the career are written, by hand or with a form. */
export const EXPERIENCES: readonly Experience[] = experiences.map(readExperience);

/** The file says 03-2027, the way Rémy reads a month in the form. The site says 2027-03, which sorts. */
export function readExperience(written: Experience): Experience {
  const from = yearFirst(written.from);
  return written.until ? { ...written, from, until: yearFirst(written.until) } : { ...written, from };
}

function yearFirst(month: string): string {
  return month.split('-').toReversed().join('-');
}

export function fromTheLatest(written: readonly Experience[]): Experience[] {
  return written.toSorted((one, other) => other.from.localeCompare(one.from));
}

const TOLD_AS_PROJECTS = ['kasten', 'kicksfolio'];

/** The latest first, without Kasten and KicksFolio, which have their box and their fridge (ADR 0011, ADR 0013). */
export function careerIn(written: readonly Experience[]): Experience[] {
  return fromTheLatest(written).filter(({ id }) => !TOLD_AS_PROJECTS.includes(id));
}

interface Reader {
  locale: Locale;
  portfolio: Portfolio;
}

export function wordsOf(experience: Experience, { locale, portfolio }: Reader): Required<ExperienceWords> {
  const shared = experience[locale];
  const own = experience.variants?.[portfolio]?.[locale];
  const text = own?.text?.trim() || shared.text;
  return { title: own?.title?.trim() || shared.title, text, story: own?.story?.trim() || shared.story?.trim() || text };
}

/** The form leaves an empty text where there is no end. */
export function periodOfExperience({ from, until }: Experience): Period {
  return until ? { from, until } : { from };
}

export function periodNamed(id: string): Period {
  const experience = EXPERIENCES.find((written) => written.id === id);
  if (!experience) throw new Error(`No experience is named ${id} in experiences.json`);
  return periodOfExperience(experience);
}
