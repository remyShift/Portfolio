import { Box3, type Object3D, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { readModel } from './avatarModel';
import { createVolvic } from './volvic';

const WIDE = 5;
const PHONE = 2.4;
const AFLOAT = { place: 0, floating: 0, adrift: 0 };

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

    float(AFLOAT, WIDE);

    expect(cat.position.x).toBeLessThan(-1.5);
    expect(cat.position.y).toBeLessThan(-1);
  });

  it('stays whole on the screen of a phone', () => {
    const { cat, float } = setUp();

    float(AFLOAT, PHONE);

    expect(new Box3().setFromObject(cat).min.x).toBeGreaterThan(-PHONE);
  });

  it('is only there at the start: he has gone before the first project', () => {
    const { cat, float } = setUp();
    const at = (place: number) => {
      float({ ...AFLOAT, place }, WIDE);
      return { isThere: cat.visible, right: new Box3().setFromObject(cat).max.x };
    };

    expect(at(0).isThere).toBe(true);
    expect(at(0.3).right).toBeLessThan(at(0).right);
    expect(at(STOPS.indexOf('kasten'))).toMatchObject({ isThere: false });
  });

  it('moves his tail and his paws as he floats', () => {
    const { boneNamed, float } = setUp();
    const angles = () => ['tail1', 'tail3', 'frontLeft'].map((name) => boneNamed(name)?.rotation.z ?? NaN);

    float(AFLOAT, WIDE);
    const before = angles();
    float({ ...AFLOAT, floating: 0.7 }, WIDE);

    angles().forEach((angle, index) => expect(angle).not.toBeCloseTo(before[index] ?? NaN, 2));
  });

  it('turns over without gravity', () => {
    const { cat, float } = setUp();
    const up = () => new Vector3(0, 1, 0).applyQuaternion(cat.quaternion).y;

    float(AFLOAT, WIDE);
    expect(up()).toBeGreaterThan(0.95);
    float({ ...AFLOAT, adrift: 1 }, WIDE);

    expect(up()).toBeLessThan(0.7);
  });
});
