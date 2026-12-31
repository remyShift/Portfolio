import { Box3, type SkinnedMesh, Vector3 } from 'three';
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
  createSkin(skeleton, model);
  skeleton.take(poseAt({ place: STOPS.indexOf(stop), floating: 0, adrift: 0 }));
  skeleton.root.updateMatrixWorld(true);
  const boxOf = (part: string) => {
    const mesh = skeleton.root.getObjectByName(part) as SkinnedMesh;
    mesh.computeBoundingBox();
    return (mesh.boundingBox ?? new Box3()).clone().applyMatrix4(mesh.matrixWorld);
  };
  const placeOf = (joint: JointName) => skeleton.joints[joint].getWorldPosition(new Vector3());
  return { boxOf, placeOf };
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

    createSkin(skeleton, model).dispose();

    expect(skeleton.root.getObjectByName('Head')).toBeDefined();
  });
});
