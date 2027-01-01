import { Box3, type Group, type Object3D, Vector3 } from 'three';

interface Place {
  bed: Group;
  /** In the units of the scene. */
  length: number;
}

/** Lays a model in the middle of its bed, and makes the bed the size that gives the model this length. */
export function layAsleep(model: Object3D, { bed, length }: Place) {
  const outline = new Box3().setFromObject(model);
  const [size, middle] = [outline.getSize(new Vector3()), outline.getCenter(new Vector3())];
  bed.scale.setScalar(length / Math.max(size.x, size.z));
  model.position.sub(new Vector3(middle.x, outline.min.y, middle.z));
  bed.add(model);
}
