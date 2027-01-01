import { Bone, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { STOPS } from '../stops';
import { readAvatarModel } from './avatarModel';
import { poseAt } from './poses';
import { createSkeleton, type JointName } from './skeleton';

function skeletonAt(stop: (typeof STOPS)[number]) {
  const skeleton = createSkeleton();
  skeleton.take(poseAt({ place: STOPS.indexOf(stop), floating: 0, adrift: 0 }));
  skeleton.root.updateMatrixWorld(true);
  const heightOf = (joint: JointName) => skeleton.joints[joint].getWorldPosition(new Vector3()).y;
  return { skeleton, heightOf };
}

describe('the skeleton of the avatar', () => {
  it('stands as the model does before any pose: its skin would be torn otherwise', async () => {
    const model = await readAvatarModel();
    const { joints } = createSkeleton();

    model.traverse((node) => {
      if (!(node instanceof Bone)) return;
      const inModel = node.getWorldPosition(new Vector3());
      const inScene = joints[node.name as JointName].getWorldPosition(new Vector3());
      expect(inScene.distanceTo(inModel), node.name).toBeLessThan(0.01);
    });
    expect.assertions(Object.keys(joints).length);
  });

  it('stands with its head over its hips, and its feet under', () => {
    const { heightOf } = skeletonAt('career');

    expect(heightOf('head')).toBeGreaterThan(heightOf('hips'));
    expect(heightOf('leftFoot')).toBeLessThan(heightOf('hips'));
    expect(heightOf('rightFoot')).toBeLessThan(heightOf('hips'));
  });

  it('waves with its right hand over its head to say goodbye', () => {
    const { heightOf } = skeletonAt('contact');

    expect(heightOf('rightHand')).toBeGreaterThan(heightOf('head'));
    expect(heightOf('leftHand')).toBeLessThan(heightOf('head'));
  });

  it('bends its knees backwards', () => {
    const { skeleton } = skeletonAt('kasten');
    const depthOf = (joint: JointName) => skeleton.joints[joint].getWorldPosition(new Vector3()).z;

    expect(depthOf('leftFoot')).toBeLessThan(depthOf('leftShin'));
  });

  it('bends its elbows forwards when its arms hang: they do not open sideways', () => {
    const { skeleton } = skeletonAt('kasten');
    const wayOf = (from: JointName, to: JointName) =>
      skeleton.root
        .worldToLocal(skeleton.joints[to].getWorldPosition(new Vector3()))
        .sub(skeleton.root.worldToLocal(skeleton.joints[from].getWorldPosition(new Vector3())));

    const forearm = wayOf('leftForearm', 'leftHand');

    expect(forearm.z).toBeGreaterThan(forearm.x);
  });
});
