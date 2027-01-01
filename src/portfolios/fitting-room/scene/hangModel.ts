import { type Material, Matrix4, type Object3D, Skeleton as Bones, SkinnedMesh, Sphere, Vector3 } from 'three';
import type { JointName, Skeleton } from './skeleton';

// All that the avatar can reach, whatever its pose.
const REACH = new Sphere(new Vector3(), 6);

/** Hangs what the model holds on the joints of the avatar, before it takes any pose. */
export function createHanger({ root, joints, bones }: Skeleton, model: Object3D) {
  // Why not its own: those of the model do not turn as the poses say.
  let jointsOfModel: Bones | null = null;
  const inOrderOf = (held: SkinnedMesh) => {
    const order = held.skeleton.bones.map((bone) => joints[bone.name as JointName]);
    const inverses = order.map((joint) => bones.boneInverses[bones.bones.indexOf(joint)] ?? new Matrix4());
    return new Bones(order, inverses);
  };

  return {
    /** One mesh for each stuff of a part, which bends with the joints. */
    hang: (part: string, stuffOf: (stuff: Material) => Material): SkinnedMesh[] =>
      skinsIn(model.getObjectByName(part)).map((held) => {
        jointsOfModel ??= inOrderOf(held);
        const mesh = new SkinnedMesh(held.geometry, stuffOf([held.material].flat()[0] as Material));
        mesh.name = held.name;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        // Why: three.js would measure it once, in the first pose, then miss it in the others.
        mesh.boundingSphere = REACH;
        root.add(mesh);
        mesh.bind(jointsOfModel, new Matrix4());
        return mesh;
      }),
    dispose: () => jointsOfModel?.dispose(),
  };
}

export type Hanger = ReturnType<typeof createHanger>;

function skinsIn(part: Object3D | undefined): SkinnedMesh[] {
  const skins: SkinnedMesh[] = [];
  part?.traverse((node) => {
    if (node instanceof SkinnedMesh) skins.push(node);
  });
  return skins;
}
