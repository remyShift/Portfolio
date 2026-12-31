import { describe, expect, it } from 'vitest';
import en from './words/en.json';
import fr from './words/fr.json';

/** Every text with where it sits, as in controls.open. */
function textsOf(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => textsOf(child, `${path}.${key}`));
}

function placeholdersOf(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).toSorted();
}

describe('the words of the reel', () => {
  it('say the same things in both languages, with the same blanks to fill', () => {
    const french = new Map(textsOf(fr));

    expect([...french.keys()]).toEqual(textsOf(en).map(([path]) => path));
    for (const [path, text] of textsOf(en))
      expect(placeholdersOf(text), path).toEqual(placeholdersOf(french.get(path)!));
  });

  it('leave no text empty, and write no date and no link, which come from the facts', () => {
    for (const [path, text] of [...textsOf(fr), ...textsOf(en)]) {
      expect(text.trim(), path).not.toBe('');
      expect(text, path).not.toMatch(/\b(19|20)\d\d\b|https?:|@/);
    }
  });
});
