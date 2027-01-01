import { Box3, type Object3D, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { readModel } from './avatarModel';
import { createVolvic } from './volvic';
import { AT_REST } from '../tour';

const WIDE = 5;
const PHONE = 2.4;

let model: Object3D;

function setUp() {
  const volvic = createVolvic();
  volvic.arrive(model);
  const boneNamed = (name: string) => volvic.cat.getObjectByName(name);
  return { ...volvic, boneNamed };
}

describe('Volvic, the cat', () => {
  beforeAll(async () => {
    model = await readModel('/models/volvic-afloat.glb');
  });

  it('is not there before his model is', () => {
    expect(createVolvic().cat.children).toHaveLength(0);
  });

  it('floats by the legs of the avatar, on the side that the projects leave free', () => {
    const { cat, float } = setUp();

    float(AT_REST, WIDE);

    expect(cat.position.x).toBeLessThan(-1.5);
    expect(cat.position.y).toBeLessThan(-1);
  });

  it('comes in from the side once the avatar is there', () => {
    const { cat, float } = setUp();
    const at = (floating: number, entered = 1) => {
      float({ ...AT_REST, floating, entered }, WIDE);
      return cat.position.x;
    };

    expect(at(1, 0.5)).toBeLessThan(-WIDE);
    expect(at(8)).toBeLessThan(-WIDE);
    expect(at(8.5)).toBeGreaterThan(at(8));
    expect(at(12)).toBeGreaterThan(-2.5);
  });

  it('comes in from the side too when his model is late', () => {
    const { cat, float, arrive } = createVolvic();
    for (const floating of [3, 8]) float({ ...AT_REST, floating }, WIDE);

    arrive(model);
    float({ ...AT_REST, floating: 8.1 }, WIDE);

    expect(cat.position.x).toBeLessThan(-WIDE);
  });

  it('stays whole on the screen of a phone', () => {
    const { cat, float } = setUp();

    float(AT_REST, PHONE);

    expect(new Box3().setFromObject(cat).min.x).toBeGreaterThan(-PHONE);
  });

  it('is only there at the start: he has gone before the first project', () => {
    const { cat, float } = setUp();
    const at = (place: number) => {
      float({ ...AT_REST, place }, WIDE);
      return { isThere: cat.visible, right: new Box3().setFromObject(cat).max.x };
    };

    expect(at(0).isThere).toBe(true);
    expect(at(0.3).right).toBeLessThan(at(0).right);
    expect(at(STOPS.indexOf('kasten'))).toMatchObject({ isThere: false });
  });

  it('moves his tail and his paws as he floats', () => {
    const { boneNamed, float } = setUp();
    const angles = () => ['tail1', 'tail3', 'frontLeft'].map((name) => boneNamed(name)?.rotation.z ?? NaN);

    float(AT_REST, WIDE);
    const before = angles();
    float({ ...AT_REST, floating: 0.7 }, WIDE);

    angles().forEach((angle, index) => expect(angle).not.toBeCloseTo(before[index] ?? NaN, 2));
  });

  it('turns over without gravity', () => {
    const { cat, float } = setUp();
    const up = () => new Vector3(0, 1, 0).applyQuaternion(cat.quaternion).y;

    float(AT_REST, WIDE);
    expect(up()).toBeGreaterThan(0.95);
    float({ ...AT_REST, adrift: 1 }, WIDE);

    expect(up()).toBeLessThan(0.7);
  });
});
