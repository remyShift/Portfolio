import { Box3, type MeshStandardMaterial, type SkinnedMesh, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { type Stop, STOPS } from '../stops';
import { readAvatarModel } from './avatarModel';
import { createHanger } from './hangModel';
import { poseAt } from './poses';
import { createSkeleton, type JointName } from './skeleton';
import { createSkin } from './skin';

let model: Awaited<ReturnType<typeof readAvatarModel>>;

/** The skin in the pose of a stop, and where its points are. */
function pose(stop: Stop) {
  const skeleton = createSkeleton();
  createSkin(createHanger(skeleton, model));
  skeleton.take(poseAt({ place: STOPS.indexOf(stop), floating: 0, adrift: 0 }));
  skeleton.root.updateMatrixWorld(true);
  const meshes: SkinnedMesh[] = [];
  skeleton.root.traverse((node) => {
    if ('isSkinnedMesh' in node) meshes.push(node as SkinnedMesh);
  });
  const box = new Box3();
  for (const mesh of meshes) {
    mesh.skeleton.update();
    mesh.computeBoundingBox();
    box.union((mesh.boundingBox ?? new Box3()).clone().applyMatrix4(mesh.matrixWorld));
  }
  const placeOf = (joint: JointName) => skeleton.joints[joint].getWorldPosition(new Vector3());
  return { meshes, box, placeOf };
}

describe('the skin of the avatar', () => {
  beforeAll(async () => {
    model = await readAvatarModel();
  });

  it('follows the arms, up to the end of the fingers', () => {
    const { box, placeOf } = pose('contact');

    expect(box.max.y).toBeGreaterThan(placeOf('rightHand').y);
    expect(box.min.y).toBeLessThan(placeOf('leftHand').y);
  });

  it('has hairs cut out of their picture, not blended: they would hide each other', () => {
    const { meshes } = pose('name');

    const hairs = meshes.map(({ material }) => material as MeshStandardMaterial).filter(({ alphaTest }) => alphaTest);

    expect(hairs).toHaveLength(1);
    expect(hairs[0]?.transparent).toBe(false);
  });

  it('has brows that melt into the skin: cut out, they would be hard black lines', () => {
    const { meshes } = pose('name');

    const brows = meshes.map(({ material }) => material as MeshStandardMaterial).find(({ name }) => name === 'brows');

    expect(brows).toMatchObject({ transparent: true, alphaTest: 0 });
  });
});
