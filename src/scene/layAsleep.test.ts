import { Box3, BoxGeometry, Group, Mesh, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { layAsleep } from './layAsleep';

it('lays a model in the middle of its bed, on it, as long as asked', () => {
  const sleeper = new Group().add(new Mesh(new BoxGeometry(4, 1, 2).translate(3, 5, -2)));
  const bed = new Group();

  layAsleep(sleeper, { bed, length: 2 });

  const outline = new Box3().setFromObject(bed);
  expect(outline.getSize(new Vector3())).toMatchObject({ x: 2, y: 0.5, z: 1 });
  expect(outline.getCenter(new Vector3())).toMatchObject({ x: 0, y: 0.25, z: 0 });
});
