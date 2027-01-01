import { describe, expect, it } from 'vitest';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { STOPS } from '../stops';
import { orbitAt } from './orbit';
import { AT_REST } from '../tour';

const WIDE = 5;
const LAST = STOPS.length - 1;
const at = (place: number, project = 0, halfWidth = WIDE) => orbitAt(project, { ...AT_REST, place }, halfWidth);

describe('the projects around the avatar', () => {
  it.each(PROJECTS_FROM_THE_LATEST)('come beside the avatar at their stop: %s', (project) => {
    const { x, z, size } = at(STOPS.indexOf(project), PROJECTS_FROM_THE_LATEST.indexOf(project));
    const nextOne = at(STOPS.indexOf(project), PROJECTS_FROM_THE_LATEST.indexOf(project) + 1);

    expect(size).toBe(1);
    expect(x).toBeGreaterThan(3);
    expect(z).toBeGreaterThan(nextOne.z);
  });

  it('stand behind the arms of the avatar, which would cut through them', () => {
    expect(at(1).z).toBeLessThan(0);
  });

  it('leave the first name alone at the start, then come from behind the avatar', () => {
    const next = PROJECTS_FROM_THE_LATEST.indexOf('kasten') + 1;

    expect(at(0).size).toBe(0);
    expect(at(1, next).size).toBe(1);
    expect(at(1, next).z).toBeLessThan(0);
  });

  it('stay on a narrow screen', () => {
    const halfWidth = 4;

    expect(at(1, 0, halfWidth).x).toBeLessThan(halfWidth - 1.3);
  });

  it('never pass in front of the avatar, but under its feet', () => {
    const places = Array.from({ length: LAST * 20 }, (_, step) => step / 20);
    const everywhere = places.flatMap((place) =>
      [...PROJECTS_FROM_THE_LATEST.keys()].map((project) => at(place, project)),
    );

    const inFront = everywhere.filter(({ x, z, size }) => z > 0 && Math.abs(x) < 1.5 && size > 0);

    expect(inFront.length).toBeGreaterThan(0);
    expect(Math.max(...inFront.map(({ y }) => y))).toBeLessThan(-3);
  });

  it('have all gone once the visit reaches the career', () => {
    const sizes = [...PROJECTS_FROM_THE_LATEST.keys()].map((project) => at(STOPS.indexOf('career'), project).size);

    expect(new Set(sizes)).toEqual(new Set([0]));
  });

  it('drift away and turn over without gravity, each its own way, and stay beside the avatar', () => {
    const [kasten, next] = [0, 1].map((project) => orbitAt(project, { ...AT_REST, place: 1, adrift: 1 }, WIDE));

    expect(Math.abs(kasten!.y - at(1).y)).toBeGreaterThan(0.2);
    expect(Math.abs(kasten!.roll)).toBeGreaterThan(0.2);
    expect(kasten!.roll).not.toBeCloseTo(next!.roll, 1);
    expect(kasten!.x).toBe(at(1).x);
  });

  it('go behind the avatar without gravity, whose arms would cut through them, and not through each other', () => {
    const depths = [...PROJECTS_FROM_THE_LATEST.keys()]
      .map((project) => orbitAt(project, { ...AT_REST, place: 1, adrift: 1 }, WIDE))
      .filter(({ size }) => size > 0)
      .map(({ z }) => z)
      .toSorted((one, other) => other - one);

    expect(depths[0]).toBeLessThan(-1.5);
    for (const [index, depth] of depths.slice(1).entries()) expect(depths[index]! - depth).toBeGreaterThan(0.6);
  });
});
