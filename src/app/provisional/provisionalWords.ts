import { careerIn, EXPERIENCES, periodOfExperience, wordsOf } from '@/content/experiences';
import { writePeriods } from '@/content/periods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import type { Portfolio } from '@/lib/portfolioChoice';
import type { Locale } from '@/types/locale';

interface Step {
  id: string;
  title: string;
  months: string;
  text: string;
}

export interface ProvisionalWords {
  /** Above the steps. */
  career: string;
  /** The latest first. */
  steps: Step[];
  /** Of the link to the address of Rémy. */
  write: string;
}

const LABELS = {
  fr: { career: 'Parcours', write: "M'écrire" },
  en: { career: 'Career', write: 'Write to me' },
} as const satisfies Record<Locale, Omit<ProvisionalWords, 'steps'>>;

/** What a portfolio says until it has its own words: the career that they all share. */
export function provisionalWordsIn(portfolio: Portfolio, locale: Locale): ProvisionalWords {
  const steps = careerIn(EXPERIENCES).map((experience) => {
    const { title, text } = wordsOf(experience, { locale, portfolio });
    return {
      id: experience.id,
      title: keepMarksWithTheirWord(title),
      months: writePeriods(locale, [periodOfExperience(experience)]),
      text: keepMarksWithTheirWord(text),
    };
  });
  return { ...LABELS[locale], steps };
}
