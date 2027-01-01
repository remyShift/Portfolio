import { describe, expect, it } from 'vitest';
import { careerIn, EXPERIENCES } from '@/content/experiences';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { draw, STAIRS, trace, traceAwake } from './drawings';
import type { Line } from './line';
import { buildStairs } from './stairs';

describe('the drawings', () => {
  it('give another shape to each project, and to the career', () => {
    const shapes = [...PROJECTS_FROM_THE_LATEST, 'career' as const].map((drawn) => JSON.stringify(trace(draw(drawn))));

    expect(new Set(shapes).size).toBe(PROJECTS_FROM_THE_LATEST.length + 1);
  });

  it('climb from the first step of the career to the latest', () => {
    const stairs: Line = trace(draw('career'));

    const climbed = stairs.slice(
      0,
      stairs.findIndex(({ ink }) => ink === 0),
    );
    const [first, latest] = [climbed[0]!, climbed.at(-1)!];
    expect(latest.x).toBeGreaterThan(first.x);
    expect(latest.y).toBeGreaterThan(first.y);
  });

  it('have a tread for each step of the career', () => {
    const steps = careerIn(EXPERIENCES).length;

    expect(draw('career').strokes[0]).toEqual(buildStairs(steps).stroke);
  });

  it('keep Volvic under the stairs, asleep or awake, without moving them for the ball', () => {
    const [low, high] = [STAIRS.treads[0]!, STAIRS.treads.at(-1)!];

    for (const line of [trace(draw('career')), traceAwake()]) {
      const climbed = line.slice(
        0,
        line.findIndex(({ ink }) => ink === 0),
      );
      const middle = (climbed[0]!.y + climbed.at(-1)!.y) / 2;
      expect(middle).toBeCloseTo((low.y + high.y) / 2, 1);
      expect(climbed[0]!.x + climbed.at(-1)!.x).toBeCloseTo(0, 1);
    }
    expect(traceAwake()).not.toEqual(trace(draw('career')));
  });

  it('have details of their own', () => {
    for (const project of PROJECTS_FROM_THE_LATEST) expect(draw(project).details, project).not.toHaveLength(0);
  });
});
