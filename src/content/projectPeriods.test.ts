import { describe, expect, it } from 'vitest';
import { periodNamed } from './experiences';
import { periodOf, projectMadeAt } from './projectPeriods';

describe('the project made at a school', () => {
  it.each([
    { school: 'le-wagon', project: 'drumn-learn' },
    { school: 'ada', project: 'enigma' },
  ] as const)('is $project at $school, and takes its time', ({ school, project }) => {
    expect(projectMadeAt(school)).toBe(project);
    expect(periodOf(project)).toEqual(periodNamed(school));
  });

  it.each(['talk', 'kasten'])('is none for %s, which is no school', (step) => {
    expect(projectMadeAt(step)).toBeUndefined();
  });
});
