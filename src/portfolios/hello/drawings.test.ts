import { describe, expect, it } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { draw } from './drawings';
import { type Line, traceLine } from './line';

describe('the drawings', () => {
  it('give another shape to each project, and to the career', () => {
    const shapes = [...PROJECTS_FROM_THE_LATEST, 'career' as const].map((drawn) =>
      JSON.stringify(traceLine(draw(drawn))),
    );

    expect(new Set(shapes).size).toBe(PROJECTS_FROM_THE_LATEST.length + 1);
  });

  it('climb from the first step of the career to the latest', () => {
    const stairs: Line = traceLine(draw('career'));

    const [first, latest] = [stairs[0]!, stairs.at(-1)!];
    expect(latest.x).toBeGreaterThan(first.x);
    expect(latest.y).toBeGreaterThan(first.y);
  });
});
