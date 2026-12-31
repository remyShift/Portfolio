import { describe, expect, it } from 'vitest';
import type { Experience } from '@/content/experiences';
import { doorWordsOf } from './doorWords';

const BAKERY: Experience = {
  id: 'bakery',
  from: '2031-02',
  fr: { title: 'La boulangerie', text: 'Je fais du pain.' },
  en: { title: 'The bakery', text: 'I bake bread.' },
};
const TOLD: Experience = { ...BAKERY, en: { ...BAKERY.en, story: 'I get up at four.\n\nThen I bake.' } };

describe('what a step of the career says at its door', () => {
  it('is its title on the plate, its text under the door, and its story cut where a line is left blank', () => {
    expect(doorWordsOf(TOLD, 'en')).toEqual({
      name: 'The bakery',
      hook: 'I bake bread.',
      paragraphs: ['I get up at four.', 'Then I bake.'],
    });
  });

  it('is not said twice when there is only a text', () => {
    expect(doorWordsOf(BAKERY, 'fr')).toMatchObject({ hook: 'Je fais du pain.', paragraphs: [] });
  });
});
