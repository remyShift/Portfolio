import { type BufferAttribute, type BufferGeometry, type Mesh, type Object3D, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { frontOf } from './fabric';
import { readGiantModel } from './giantModel';

let model: Object3D;
beforeAll(async () => {
  model = await readGiantModel();
});

const fabricOf = (name: string): BufferGeometry => (model.getObjectByName(name) as Mesh).geometry;

/** Its points, and the way that each one faces. */
function pointsOf(fabric: BufferGeometry) {
  const [place, facing] = ['position', 'normal'].map((name) => fabric.getAttribute(name) as BufferAttribute);
  return Array.from({ length: place!.count }, (_, point) => ({
    at: new Vector3().fromBufferAttribute(place!, point),
    facing: new Vector3().fromBufferAttribute(facing!, point),
  }));
}

describe('the hood', () => {
  it('stays close to his neck', () => {
    const reach = (name: string) => Math.max(...pointsOf(fabricOf(name)).map(({ at }) => Math.abs(at.x)));

    expect(reach('Hood')).toBeLessThan(reach('PlaidHood') * 1.8);
  });
});

describe('the hoodie', () => {
  it('is as light under its embroidery as around it', () => {
    const fabric = fabricOf('Hoodie');
    const shade = fabric.getAttribute('color') as BufferAttribute;
    const lightBetween = (low: number, high: number) => {
      const shades = pointsOf(fabric).flatMap(({ at }, point) =>
        Math.abs(at.x) < 0.5 && at.y > low && at.y < high ? [shade.getX(point)] : [],
      );
      return shades.reduce((sum, one) => sum + one, 0) / shades.length;
    };

    expect(lightBetween(-0.3, 0.7)).toBeGreaterThan(lightBetween(-1.4, -0.8) * 0.85);
  });
});

describe('the jeans', () => {
  it('have no seam down the front of a leg', () => {
    // A point is there twice where the fabric starts and ends.
    const seen = new Set<string>();
    const sewnInFront = pointsOf(fabricOf('Jeans')).filter(({ at, facing }) => {
      const [place, isInFront] = [at.toArray().join(), facing.z > 0.75 && at.y < -3.6];
      const isTwice = seen.has(place);
      seen.add(place);
      return isTwice && isInFront;
    });

    expect(sewnInFront).toEqual([]);
  });

  it('carry flowers that stand out of the denim', () => {
    const inFront = pointsOf(fabricOf('Flowers')).filter(({ facing }) => facing.z > 0.9);

    const heights = inFront
      .filter((_, number) => number % 25 === 0)
      .map(({ at }) => at.z - (frontOf(fabricOf('Jeans'), { x: at.x, y: at.y, reach: 0.3 })(at.x, at.y) ?? at.z));
    const flat = heights.filter((height) => height < 0.005);

    expect(heights.length).toBeGreaterThan(20);
    expect(flat.length).toBeLessThan(heights.length / 10);
  });
});
