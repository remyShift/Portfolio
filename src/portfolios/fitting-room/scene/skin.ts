import {
  type BufferGeometry,
  Float32BufferAttribute,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  SkinnedMesh,
  Sphere,
  SRGBColorSpace,
  TextureLoader,
  Uint16BufferAttribute,
  Vector3,
} from 'three';
import type { JointName, Skeleton } from './skeleton';

/** Where the skin goes from one joint to the next, from the top: it bends there, over some height. */
interface Bend {
  height: number;
  reach: number;
  below: JointName;
}

interface Part {
  top: JointName;
  bends: Bend[];
}

const armOf = (side: 'left' | 'right'): Part => ({
  top: `${side}UpperArm`,
  bends: [
    { height: 0.7, reach: 0.13, below: `${side}Forearm` },
    { height: 0.03, reach: 0.07, below: `${side}Hand` },
  ],
});

/** The parts of the model, by their names in `models/avatar/build.py`. */
const PARTS: Record<string, Part> = {
  LeftArm: armOf('left'),
  RightArm: armOf('right'),
  Head: { top: 'head', bends: [{ height: 1.68, reach: 0.12, below: 'torso' }] },
};
/** How many joints can hold a point of the skin: three.js wants four places, whatever is in them. */
const HOLDS = 4;
// All that the avatar can reach, whatever its pose.
const REACH = new Sphere(new Vector3(), 6);

const SKIN = { color: '#dba88c', roughness: 0.6 };

interface Drawn {
  model: Object3D;
  /** Once the tattoos can be drawn. */
  onPicture: () => void;
}

/** The skin of the avatar, which bends with its joints. */
export function createSkin({ root, joints, bones }: Skeleton, { model, onPicture }: Drawn) {
  const bare = new MeshStandardMaterial(SKIN);
  const tattooed = new MeshStandardMaterial(SKIN);
  // Why: a picture that has not arrived is drawn black, and it may never arrive.
  const tattoos = loadTattoos(() => {
    tattooed.map = tattoos;
    tattooed.needsUpdate = true;
    onPicture();
  });
  const numberOf = (joint: JointName) => bones.bones.indexOf(joints[joint]);
  for (const [name, part] of Object.entries(PARTS)) {
    const drawn = model.getObjectByName(name);
    if (!(drawn instanceof Mesh)) continue;
    const mesh = new SkinnedMesh(
      holdByJoints(drawn.geometry as BufferGeometry, part, numberOf),
      name === 'Head' ? bare : tattooed,
    );
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // Why: three.js would measure it once, in the first pose, then miss it in the others.
    mesh.boundingSphere = REACH;
    root.add(mesh);
    mesh.bind(bones, new Matrix4());
  }

  return {
    dispose: () => {
      [tattoos, bare, tattooed, bones].forEach((held) => held.dispose());
    },
  };
}

function holdByJoints(shape: BufferGeometry, part: Part, numberOf: (joint: JointName) => number): BufferGeometry {
  const position = shape.getAttribute('position');
  const holders = new Uint16BufferAttribute(position.count * HOLDS, HOLDS);
  const strengths = new Float32BufferAttribute(position.count * HOLDS, HOLDS);
  for (let point = 0; point < position.count; point++) {
    const { above, below, way } = holdAt(position.getY(point), part);
    holders.setXY(point, numberOf(above), numberOf(below));
    strengths.setXY(point, 1 - way, way);
  }
  return shape.setAttribute('skinIndex', holders).setAttribute('skinWeight', strengths);
}

/** The two joints that share a height of the skin, and how much the second one has of it. */
function holdAt(height: number, { top, bends }: Part) {
  let above = top;
  for (const { height: middle, reach, below } of bends) {
    const way = MathUtils.smoothstep(middle - height, -reach, reach);
    if (way < 1) return { above, below, way };
    above = below;
  }
  return { above, below: above, way: 0 };
}

/** White where the skin is bare: the picture darkens its colour. */
function loadTattoos(onPicture: () => void) {
  const picture = new TextureLoader().load('/models/tattoos.webp', onPicture);
  picture.colorSpace = SRGBColorSpace;
  // Why: the model counts from the top of the picture, as every glTF does.
  picture.flipY = false;
  picture.anisotropy = 8;
  return picture;
}
