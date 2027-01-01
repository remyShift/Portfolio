import { describe, expect, it } from 'vitest';
import { AT_REST } from '../tour';
import { avatarComingIn, pictureComingOut } from './entrance';
import { orbitAt } from './orbit';

const WIDE = 5;
const PROJECTS = [0, 1, 2, 3, 4];

describe('how the avatar comes in', () => {
  it('grows from nothing as it turns to face the visitor, then leaves no trace of it', () => {
    const sizes = [0, 0.5, 0.75, 1].map((entered) => avatarComingIn(entered).size);

    expect(sizes[0]).toBe(0);
    expect(sizes).toEqual(sizes.toSorted((one, other) => one - other));
    expect(Math.abs(avatarComingIn(0.3).turn)).toBeGreaterThan(1);
    expect(avatarComingIn(1)).toEqual({ size: 1, turn: 0 });
  });
});

describe('the pictures of the projects, when the avatar comes in', () => {
  it('fly out from behind it, each its own way, until they leave the screen', () => {
    const at = (entered: number) => PROJECTS.map((project) => pictureComingOut(project, entered, WIDE));
    const distances = (entered: number) => at(entered).map(({ x, y }) => Math.hypot(x, y));

    expect(Math.max(...distances(0))).toBeLessThan(0.1);
    expect(Math.min(...distances(0.4))).toBeGreaterThan(1);
    expect(new Set(at(0.4).map(({ x, y }) => Math.round(Math.atan2(y, x) * 2))).size).toBe(PROJECTS.length);
    expect(at(0.4).every(({ size, z }) => size > 0 && z < 0)).toBe(true);
    expect(at(1).every(({ size }) => size === 0)).toBe(true);
  });

  it('are on their way until it is there, then wait for their stop', () => {
    expect(orbitAt(0, { ...AT_REST, entered: 0.4 }, WIDE)).toEqual(pictureComingOut(0, 0.4, WIDE));
    expect(orbitAt(0, AT_REST, WIDE).size).toBe(0);
  });

  it('give way to the visit when the visitor already scrolls', () => {
    const moment = { ...AT_REST, place: 1 };

    expect(orbitAt(0, { ...moment, entered: 0.4 }, WIDE)).toEqual(orbitAt(0, moment, WIDE));
  });
});
