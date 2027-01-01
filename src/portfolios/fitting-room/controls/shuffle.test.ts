import { expect, it } from 'vitest';
import { shuffledAt } from './shuffle';

const lettersOf = (text: string) => [...text].toSorted().join('');

it('mixes the letters of a word up, then puts them back from the left', () => {
  const [start, middle, end] = [0, 0.5, 1].map((progress) => shuffledAt('Parcours', { progress, roll: () => 0.3 }));

  expect(start).not.toBe('Parcours');
  expect(lettersOf(start!)).toBe(lettersOf('Parcours'));
  expect(middle?.slice(0, 4)).toBe('Parc');
  expect(middle).not.toBe('Parcours');
  expect(end).toBe('Parcours');
});

it('keeps the spaces where they are, so that the words keep their length', () => {
  expect(shuffledAt('Mettre le son', { progress: 0, roll: () => 0.6 })).toMatch(/^\S{6} \S{2} \S{3}$/);
});
