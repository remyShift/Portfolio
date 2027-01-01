import { type BufferGeometry, Mesh, type Object3D, Raycaster, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { frontOf } from './fabric';
import { readGiantModel } from './giantModel';
import { createPatches } from './patches';

const STEPS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

let model: Object3D;
let jeans: Mesh<BufferGeometry>;
beforeAll(async () => {
  model = await readGiantModel();
  jeans = model.getObjectByName('Jeans') as Mesh<BufferGeometry>;
});

describe('the patches of the jeans', () => {
  it('follow the fabric they are sewn on', () => {
    const { all } = createPatches(STEPS, jeans);
    const ray = new Raycaster();

    for (const { mesh } of all) {
      const middle = new Vector3().fromBufferAttribute(mesh.geometry.getAttribute('position'), 67);
      ray.set(new Vector3(middle.x, middle.y, 6), new Vector3(0, 0, -1));
      const [fabric] = ray.intersectObject(new Mesh(jeans.geometry));

      expect(middle.z).toBeGreaterThan(fabric!.point.z);
      expect(middle.z - fabric!.point.z).toBeLessThan(0.1);
    }
  });

  it('cover the flowers of the denim, which would hide their words', () => {
    const { geometry } = model.getObjectByName('Flowers') as Mesh<BufferGeometry>;
    const places = geometry.getAttribute('position');
    const flowers = Array.from({ length: places.count }, (_, point) =>
      new Vector3().fromBufferAttribute(places, point),
    ).filter(({ z }) => z > 0);

    for (const { mesh, flat } of createPatches(STEPS, jeans).all) {
      const patch = frontOf(mesh.geometry, { x: flat.left + flat.width / 2, y: flat.top - flat.height / 2, reach: 1 });
      const over = flowers.filter(({ x, y, z }) => z > (patch(x, y) ?? Infinity));

      expect(over).toEqual([]);
    }
  });
});
