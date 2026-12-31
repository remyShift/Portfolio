import { Box3, type BufferGeometry, type MeshStandardMaterial, type SkinnedMesh, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { type Stop, STOPS } from '../stops';
import { readAvatarModel } from './avatarModel';
import { poseAt } from './poses';
import { createSkeleton, type JointName } from './skeleton';
import { createSkin } from './skin';

let model: Awaited<ReturnType<typeof readAvatarModel>>;

/** Where a part of the skin is, in the pose of a stop. */
function pose(stop: Stop) {
  const skeleton = createSkeleton();
  createSkin(skeleton, { model, onPicture: () => undefined });
  skeleton.take(poseAt({ place: STOPS.indexOf(stop), floating: 0, adrift: 0 }));
  skeleton.root.updateMatrixWorld(true);
  const boxOf = (part: string) => {
    const mesh = skeleton.root.getObjectByName(part) as SkinnedMesh;
    mesh.computeBoundingBox();
    return (mesh.boundingBox ?? new Box3()).clone().applyMatrix4(mesh.matrixWorld);
  };
  /** Where the picture of its tattoos is read, for a part of the skin. */
  const halfOf = (part: string) => {
    const { geometry, material } = skeleton.root.getObjectByName(part) as SkinnedMesh<
      BufferGeometry,
      MeshStandardMaterial
    >;
    const across = Array.from({ length: geometry.getAttribute('position').count }, (_, point) =>
      geometry.getAttribute('uv').getX(point),
    );
    const sideOf = (place: number) => (material.map && place < 0.5 ? 'left' : 'right');
    return { from: sideOf(Math.min(...across)), to: sideOf(Math.max(...across) - 0.001) };
  };
  const placeOf = (joint: JointName) => skeleton.joints[joint].getWorldPosition(new Vector3());
  return { boxOf, halfOf, placeOf };
}

describe('the skin of the avatar', () => {
  beforeAll(async () => {
    model = await readAvatarModel();
  });

  it('follows the arms, up to the end of the fingers', () => {
    const { boxOf, placeOf } = pose('contact');

    expect(boxOf('RightArm').max.y).toBeGreaterThan(placeOf('rightHand').y);
    expect(boxOf('LeftArm').min.y).toBeLessThan(placeOf('leftHand').y);
  });

  it('stays on the avatar once freed: React frees a scene that it shows again, in development', () => {
    const skeleton = createSkeleton();

    createSkin(skeleton, { model, onPicture: () => undefined }).dispose();

    expect(skeleton.root.getObjectByName('Head')).toBeDefined();
  });

  it('wears its tattoos on both arms, each from its half of the picture', () => {
    const { halfOf } = pose('name');

    expect(halfOf('LeftArm')).toEqual({ from: 'left', to: 'left' });
    expect(halfOf('RightArm')).toEqual({ from: 'right', to: 'right' });
  });
});
