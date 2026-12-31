import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/routing';
import en from './words/en.json';
import fr from './words/fr.json';

const WORDS = { fr, en };
// Why: what a tag of the lining holds on a phone, under the picture of the project.
const LONGEST_LINE = 60;
const LONGEST_STORY = 280;

/** Every text with where it sits, as in jacket.tags.kasten.line. */
function textsOf(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    textsOf(child, path ? `${path}.${key}` : key),
  );
}

function placeholdersOf(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).toSorted();
}

it('says the same things in both languages, with the same blanks to fill', () => {
  const french = new Map(textsOf(fr));

  expect([...french.keys()]).toEqual(textsOf(en).map(([path]) => path));
  for (const [path, text] of textsOf(en)) expect(placeholdersOf(text), path).toEqual(placeholdersOf(french.get(path)!));
});

describe.each(routing.locales)('the words of the giant in %s', (locale) => {
  const words = WORDS[locale];

  it('leave no text empty', () => {
    for (const [path, text] of textsOf(words)) expect(text.trim(), path).not.toBe('');
  });

  it('write no date and no link, which come from the facts', () => {
    for (const [path, text] of textsOf(words)) expect(text, path).not.toMatch(/\b(19|20)\d\d\b|https?:|@/);
  });

  it('fit every project on its tag', () => {
    for (const { line, story } of Object.values(words.jacket.tags)) {
      expect(line.length, line).toBeLessThanOrEqual(LONGEST_LINE);
      expect(story.length, story).toBeLessThanOrEqual(LONGEST_STORY);
    }
  });
});
