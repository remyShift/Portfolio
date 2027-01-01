import { describe, expect, it } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { AT_REST, type Moment } from '../tour';
import { STOPS } from '../stops';
import { orbitAt } from './orbit';

const WIDE = 5;
/** In the units of the avatar, from its hips, on a small laptop. */
const WORDS = { edge: -2.2, halfHeight: 1.2 };
const HALF_A_PICTURE = 1.375;
const PROJECTS = [...PROJECTS_FROM_THE_LATEST.keys()];
const at = (place: number, project = 0, moment: Partial<Moment> = {}) =>
  orbitAt(project, { ...AT_REST, place, ...moment }, WIDE);
/** All along a whole turn. */
const TURN = Array.from({ length: 120 }, (_, step) => step / 120);
const allAlong = (project: number, moment: Partial<Moment> = {}) =>
  TURN.map((turned) => at(1, project, { turned, ...moment }));

describe('the projects around the avatar', () => {
  it.each(PROJECTS_FROM_THE_LATEST)('come beside the avatar at their stop, the largest of all: %s', (project) => {
    const number = PROJECTS_FROM_THE_LATEST.indexOf(project);
    const { x, y, z, size } = at(STOPS.indexOf(project), number);
    const others = PROJECTS.filter((other) => other !== number).map((other) => at(STOPS.indexOf(project), other).size);

    expect(size).toBe(1);
    expect(Math.max(...others)).toBeLessThan(0.7);
    expect(x).toBeGreaterThan(3);
    expect(Math.abs(y)).toBeLessThan(0.8);
    // Behind his arms, which would cut through it.
    expect(z).toBeLessThan(0);
  });

  it('go all the way around the avatar, and are all there to be seen', () => {
    for (const project of PROJECTS) {
      const way = allAlong(project);

      expect(Math.min(...way.map(({ size }) => size))).toBeGreaterThan(0.3);
      for (const side of [-1, 1]) {
        expect(Math.max(...way.map(({ x }) => side * x))).toBeGreaterThan(2);
        expect(Math.max(...way.map(({ z }) => side * z))).toBeGreaterThan(1);
      }
    }
  });

  it('pass in front of his shins, and never hide his face nor what he wears over them', () => {
    const inFront = PROJECTS.flatMap((project) => allAlong(project)).filter(({ x, z }) => z > 0 && Math.abs(x) < 0.7);

    expect(inFront.length).toBeGreaterThan(0);
    expect(Math.max(...inFront.map(({ y }) => y))).toBeLessThan(-1.7);
  });

  it('go round the words on his right side, over them or between them and him', () => {
    const beside = PROJECTS.flatMap((project) => allAlong(project)).filter(({ y }) => Math.abs(y) < WORDS.halfHeight);

    expect(Math.min(...beside.map(({ x, size }) => x - size * HALF_A_PICTURE))).toBeGreaterThan(WORDS.edge);
  });

  it('keep away from each other', () => {
    const gaps = TURN.flatMap((turned) => {
      const around = PROJECTS.map((project) => at(1, project, { turned }));
      return around.flatMap((one, index) =>
        around.slice(index + 1).map((other) => Math.hypot(one.x - other.x, one.y - other.y, one.z - other.z)),
      );
    });

    expect(Math.min(...gaps)).toBeGreaterThan(1.5);
  });

  it('stay on a narrow screen', () => {
    const halfWidth = 4;

    expect(orbitAt(0, { ...AT_REST, place: 1 }, halfWidth).x).toBeLessThan(halfWidth - 1.3);
  });

  it('leave the first name alone at the start, and the career too', () => {
    for (const stop of ['name', 'career'] as const)
      expect(PROJECTS.map((project) => at(STOPS.indexOf(stop), project).size)).toEqual(PROJECTS.map(() => 0));
  });

  it('drift and turn over without gravity, each its own way', () => {
    const [kasten, next] = [0, 1].map((project) => at(1, project, { adrift: 1 }));

    expect(Math.abs(kasten!.y - at(1).y)).toBeGreaterThan(0.2);
    expect(Math.abs(kasten!.roll)).toBeGreaterThan(0.2);
    expect(kasten!.roll).not.toBeCloseTo(next!.roll, 1);
    expect(kasten!.x).toBe(at(1).x);
  });

  it('stay behind the avatar without gravity, whose arms and legs would cut through them', () => {
    const depths = PROJECTS.flatMap((project) => allAlong(project, { adrift: 1 })).map(({ z }) => z);

    expect(Math.max(...depths)).toBeLessThan(-1.5);
  });
});
