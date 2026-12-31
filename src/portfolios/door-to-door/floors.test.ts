import { describe, expect, it } from 'vitest';
import type { Experience } from '@/content/experiences';
import { floorsOf, stepsBehind } from './floors';

const lived = (id: string, from: string): Experience => ({
  id,
  from,
  fr: { title: `Chez ${id}`, text: `Le travail chez ${id}.` },
  en: { title: `At ${id}`, text: `The work at ${id}.` },
});

describe('the floors of the building', () => {
  it('climb the career from its first step, up to the place of the visitor', () => {
    expect(floorsOf([lived('bakery', '2031-02'), lived('school', '2029-09')])).toEqual([
      'school',
      'bakery',
      'your-place',
    ]);
  });

  it('tell both tries at School 42 behind the same door', () => {
    const written = [lived('second-piscine', '2023-08'), lived('first-piscine', '2022-09'), lived('job', '2020-09')];

    expect(floorsOf(written)).toEqual(['job', 'school-42', 'your-place']);
  });
});

describe('the steps of the career behind a door', () => {
  const written = [lived('second-piscine', '2023-08'), lived('first-piscine', '2022-09'), lived('job', '2020-09')];

  it('are told from the first one, and there is none behind the door of the visitor', () => {
    expect(stepsBehind('job', written).map(({ id }) => id)).toEqual(['job']);
    expect(stepsBehind('school-42', written).map(({ id }) => id)).toEqual(['first-piscine', 'second-piscine']);
    expect(stepsBehind('your-place', written)).toEqual([]);
  });
});
