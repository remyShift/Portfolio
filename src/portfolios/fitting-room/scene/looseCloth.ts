import {
  Box3,
  type BufferGeometry,
  Float32BufferAttribute,
  type Material,
  MathUtils,
  MeshDepthMaterial,
  Quaternion,
  type SkinnedMesh,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { type Stop, STOPS } from '../stops';
import { createHem } from './hems';
import { poseAt } from './poses';
import { createSkeleton, type JointName, type Skeleton } from './skeleton';

interface HemPlace {
  joint: JointName;
  /** How far under its joint the hem is, and how far it can go from there. */
  under: number;
  slack: number;
  /** How far up it goes without gravity. */
  lift: number;
  /** How much it swells. A leg of trousers that swells as much as a top hides the shoe. */
  swell: number;
}

/** In the order that the graphics card knows them. A tee that goes further would let the trousers through. */
const HEMS = {
  shirt: { joint: 'hips', under: 0.3, slack: 0.05, lift: 0.09, swell: 1 },
  leftSleeve: { joint: 'leftUpperArm', under: 0.5, slack: 0.06, lift: 0.05, swell: 0.5 },
  rightSleeve: { joint: 'rightUpperArm', under: 0.5, slack: 0.06, lift: 0.05, swell: 0.5 },
  leftLeg: { joint: 'leftShin', under: 1.1, slack: 0.05, lift: 0.02, swell: 0.8 },
  rightLeg: { joint: 'rightShin', under: 1.1, slack: 0.05, lift: 0.02, swell: 0.8 },
} satisfies Record<string, HemPlace>;
type HemName = keyof typeof HEMS;
const HEM_NAMES = Object.keys(HEMS) as HemName[];

// In the model before any pose. Over these heights, a garment holds to the body.
const LOOSE_UNDER = { shirt: 0.75, leg: -0.75 };
const SHOULDER = { x: 0.45, y: 1.223 };
/** The way of an arm from its shoulder to its elbow, and its length. */
const ARM = { x: 0.652, y: -0.758, length: 0.716 };
/** The part of a long sleeve that its cuff does not hold. */
const UP_TO_CUFF = 0.88;
/** How far cloth goes from the body without gravity. */
const SWELLING = 0.07;
/** How much of its slack the weight of the cloth takes on a limb turned by a quarter. */
const WEIGHT = 0.4;
const DOWN = new Vector3(0, -1, 0);

const BENT = `#include <skinning_vertex>
  mat4 limb = skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW;
  vec3 away = (bindMatrixInverse * limb * bindMatrix * vec4(outwards, 0.0)).xyz;
  float wave = 0.75 + 0.45 * sin(4.0 * position.y + 3.5 * position.x + 3.5 * position.z + 1.4 * time);
  transformed += looseness * (hems[int(hem + 0.5)] + away * swelling * wave);`;
const DECLARED = `#include <common>
  attribute float looseness;
  attribute float hem;
  attribute vec3 outwards;
  uniform vec3 hems[${HEM_NAMES.length}];
  uniform float swelling;
  uniform float time;`;

export interface Air {
  /** From 1, on earth, to 0. */
  gravity: number;
  /** In seconds. */
  time: number;
}

/** What is not held in the clothes: it trails behind the body, falls to the ground, and swells without gravity. Its folds are those of a stop. */
export function createLooseCloth({ root, joints }: Skeleton, fellAt: Stop) {
  const wayDown = downIn(fellAt);
  const hems = HEM_NAMES.map((name) => ({ ...HEMS[name], hem: createHem(), fell: wayDown(HEMS[name].joint) }));
  const uniforms = { hems: { value: hems.map(() => new Vector3()) }, swelling: { value: 0 }, time: { value: 0 } };
  const at = new Vector3();
  const limb = new Vector3();
  const fallen = new Vector3();
  const pull = new Vector3();
  const turned = new Quaternion();
  const backToAvatar = new Quaternion();

  return {
    uniforms,
    /** Lets the ends of a garment go. */
    loosen: (mesh: SkinnedMesh, part: 'Top' | 'Trousers') => {
      measure(mesh, part);
      const stuffs = [mesh.material].flat();
      stuffs.forEach((stuff) => bend(stuff, uniforms));
      const shadow = createShadow(uniforms);
      stuffs[0]?.addEventListener('dispose', () => shadow.dispose());
      Object.assign(mesh, { customDepthMaterial: shadow });
    },
    /** Moves every hem as the avatar has moved. No time spent: each is at once where it ends. */
    follow: ({ gravity, time }: Air, elapsed: number) => {
      root.updateMatrixWorld(true);
      root.getWorldQuaternion(backToAvatar).invert();
      const size = root.scale.x;
      hems.forEach(({ joint, under, slack, lift, hem, fell }, index) => {
        const held = joints[joint];
        limb.copy(DOWN).applyQuaternion(held.getWorldQuaternion(turned));
        fallen.copy(fell).applyQuaternion(turned);
        pull.subVectors(DOWN, fallen).multiplyScalar(gravity * slack * WEIGHT);
        pull.addScaledVector(fallen, (gravity - 1) * lift);
        at.setFromMatrixPosition(held.matrixWorld).divideScalar(size).addScaledVector(limb, under);
        uniforms.hems.value[index]
          ?.copy(hem.follow({ at, pull, slack: slack + (1 - gravity) * lift }, elapsed))
          .applyQuaternion(backToAvatar);
      });
      uniforms.swelling.value = SWELLING * (1 - gravity);
      uniforms.time.value = time;
    },
  };
}

export type LooseCloth = ReturnType<typeof createLooseCloth>;

/** Where the ground was for each joint when the clothes of a stop fell, in the axes of the joint. */
function downIn(stop: Stop) {
  const { root, joints, take } = createSkeleton();
  take(poseAt({ place: STOPS.indexOf(stop), floating: 0, adrift: 0 }));
  root.updateMatrixWorld(true);
  return (joint: JointName) =>
    DOWN.clone().applyQuaternion(joints[joint].getWorldQuaternion(new Quaternion()).invert());
}

type Uniforms = LooseCloth['uniforms'];

function bend(stuff: Material, uniforms: Uniforms) {
  Object.assign(stuff, {
    onBeforeCompile: (shader: WebGLProgramParametersWithUniforms) => bendShader(shader, uniforms),
    customProgramCacheKey: () => 'loose cloth',
  });
}

/** Draws the shadow of one garment. Why not one for all: three.js would cut them all where the first one is cut. */
function createShadow(uniforms: Uniforms) {
  return Object.assign(new MeshDepthMaterial(), {
    onBeforeCompile: (shader: WebGLProgramParametersWithUniforms) => bendShader(shader, uniforms),
    customProgramCacheKey: () => 'shadow of loose cloth',
  });
}

function bendShader(shader: WebGLProgramParametersWithUniforms, uniforms: Uniforms) {
  Object.assign(shader.uniforms, uniforms);
  Object.assign(shader, {
    vertexShader: shader.vertexShader
      .replace('#include <common>', DECLARED)
      .replace('#include <skinning_vertex>', BENT),
  });
}

/** Writes on each point of a garment which hem it follows, and how much: from 0, held, to 1, at the hem. */
function measure({ geometry, skeleton }: SkinnedMesh, part: 'Top' | 'Trousers') {
  const names = skeleton.bones.map(({ name }) => name as JointName);
  const points = part === 'Trousers' ? alongLegs(geometry) : alongTop(geometry, names);
  const ends = new Map<HemName, number>();
  for (const { hem, along } of points) ends.set(hem, Math.max(ends.get(hem) ?? 0, along));

  const looseness = points.map(({ hem, along }) => loosenessAt(along, { hem, end: ends.get(hem) ?? 1 }));
  geometry.setAttribute('looseness', new Float32BufferAttribute(looseness, 1));
  geometry.setAttribute(
    'hem',
    new Float32BufferAttribute(
      points.map(({ hem }) => HEM_NAMES.indexOf(hem)),
      1,
    ),
  );
  geometry.setAttribute('outwards', new Float32BufferAttribute(outwardsOf(geometry, points), 3));
}

/** How high a piece of garment is whose middle is measured at once. */
const SLICE = 0.1;

/** The way from the middle of the limb to each point. Why not the normals: in the folds, they go everywhere. */
function outwardsOf({ attributes: { position } }: BufferGeometry, points: Point[]): number[] {
  const slices = new Map<string, Box3>();
  const at = points.map((_, index) => new Vector3().fromBufferAttribute(position!, index));
  const sliceOf = ({ hem, along }: Point) => `${hem} ${Math.floor(along / SLICE)}`;
  points.forEach((point, index) => {
    const slice = slices.get(sliceOf(point)) ?? new Box3();
    slices.set(sliceOf(point), slice.expandByPoint(at[index]!));
  });
  const middle = new Vector3();
  return points.flatMap((point, index) => {
    slices.get(sliceOf(point))?.getCenter(middle);
    return at[index]!.sub(middle).setLength(HEMS[point.hem].swell).toArray();
  });
}

interface Point {
  hem: HemName;
  /** How far down its garment it is, from where it is held. */
  along: number;
}

function loosenessAt(along: number, { hem, end }: { hem: HemName; end: number }): number {
  const isCuffed = hem.endsWith('Sleeve') && end > ARM.length;
  const way = MathUtils.clamp(along / (isCuffed ? end * UP_TO_CUFF : end), 0, 1);
  return isCuffed ? Math.sin(Math.PI * way) ** 2 : way ** 2;
}

function alongLegs({ attributes }: BufferGeometry): Point[] {
  const { position } = attributes;
  return Array.from({ length: position?.count ?? 0 }, (_, index) => ({
    hem: (position?.getX(index) ?? 0) > 0 ? 'leftLeg' : 'rightLeg',
    along: LOOSE_UNDER.leg - (position?.getY(index) ?? 0),
  }));
}

function alongTop({ attributes }: BufferGeometry, names: JointName[]): Point[] {
  const { position, skinIndex } = attributes;
  return Array.from({ length: position?.count ?? 0 }, (_, index) => {
    const [x, y] = [position?.getX(index) ?? 0, position?.getY(index) ?? 0];
    // The first joint of a point is the one that holds it most.
    const joint = names[skinIndex?.getX(index) ?? 0] ?? 'torso';
    if (!/Arm|Forearm|Hand/.test(joint)) return { hem: 'shirt', along: LOOSE_UNDER.shirt - y };
    const along = (Math.abs(x) - SHOULDER.x) * ARM.x + (y - SHOULDER.y) * ARM.y;
    return { hem: x > 0 ? 'leftSleeve' : 'rightSleeve', along: along - ARM.length * 0.2 };
  });
}
