import { type Experience, wordsOf } from '@/content/experiences';
import type { Locale } from '@/types/locale';

const BLANK_LINE = /\s*\n\s*\n\s*/;

export function doorWordsOf(experience: Experience, locale: Locale) {
  const { title, text, story } = wordsOf(experience, { locale, portfolio: 'door-to-door' });
  return { name: title, hook: text, paragraphs: story === text ? [] : story.split(BLANK_LINE) };
}
