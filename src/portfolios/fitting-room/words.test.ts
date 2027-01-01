import { describe, expect, it } from 'vitest';
import { PROJECTS } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { STOPS_WITH_OUTFIT } from './wardrobe';
import en from './words/en.json';
import fr from './words/fr.json';

const WORDS = { fr, en };

/** Every text with where it sits, as in projects.kasten.line. */
function textsOf(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    textsOf(child, path ? `${path}.${key}` : key),
  );
}

function placeholdersOf(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).toSorted();
}

describe('the words of the fitting room', () => {
  it('say the same things in both languages, with the same blanks to fill', () => {
    const french = new Map(textsOf(fr));

    expect([...french.keys()]).toEqual(textsOf(en).map(([path]) => path));
    for (const [path, text] of textsOf(en))
      expect(placeholdersOf(text), path).toEqual(placeholdersOf(french.get(path)!));
  });

  it('have a text for every project, and an outfit for every stop but the first, which only says who he is', () => {
    expect(Object.keys(fr.projects).toSorted()).toEqual(Object.keys(PROJECTS).toSorted());
    expect(Object.keys(fr.outfits)).toEqual(STOPS_WITH_OUTFIT);
  });
});

describe.each(routing.locales)('the words of the fitting room in %s', (locale) => {
  it('leave no text empty', () => {
    for (const [path, text] of textsOf(WORDS[locale])) expect(text.trim(), path).not.toBe('');
  });

  it('write no date and no link, which come from the facts', () => {
    for (const [path, text] of textsOf(WORDS[locale])) expect(text, path).not.toMatch(/\b(19|20)\d\d\b|https?:|@/);
  });
});
