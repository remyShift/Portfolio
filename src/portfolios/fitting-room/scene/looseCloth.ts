import {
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
import { createHem } from './hems';
import type { JointName, Skeleton } from './skeleton';

interface HemPlace {
  joint: JointName;
  /** How far under its joint the hem is, and how far it can go from there. */
  under: number;
  slack: number;
}

/** In the order that the graphics card knows them. A tee that goes further would let the trousers through. */
const HEMS = {
  shirt: { joint: 'hips', under: 0.3, slack: 0.05 },
  leftSleeve: { joint: 'leftUpperArm', under: 0.5, slack: 0.06 },
  rightSleeve: { joint: 'rightUpperArm', under: 0.5, slack: 0.06 },
  leftLeg: { joint: 'leftShin', under: 1.1, slack: 0.12 },
  rightLeg: { joint: 'rightShin', under: 1.1, slack: 0.12 },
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
const SWELLING = 0.055;

const BENT = `#include <skinning_vertex>
  transformed += looseness * (hems[int(hem + 0.5)] + objectNormal * swelling * (0.7 + 0.5 * sin(5.0 * position.y + 4.0 * position.x + 1.4 * time)));`;
const DECLARED = `#include <common>
  attribute float looseness;
  attribute float hem;
  uniform vec3 hems[${HEM_NAMES.length}];
  uniform float swelling;
  uniform float time;`;

/** A shadow is drawn without the normals, which the swelling needs. */
const WITH_NORMALS = `#include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>`;

interface Air {
  /** From 1, on earth, to 0. */
  gravity: number;
  /** In seconds. */
  time: number;
}

/** What is not held in the clothes: it trails behind the body, falls to the ground, and swells without gravity. */
export function createLooseCloth({ root, joints }: Skeleton) {
  const hems = HEM_NAMES.map((name) => ({ ...HEMS[name], hem: createHem(HEMS[name]) }));
  const uniforms = { hems: { value: hems.map(() => new Vector3()) }, swelling: { value: 0 }, time: { value: 0 } };
  const at = new Vector3();
  const limb = new Vector3();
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
      hems.forEach(({ joint, under, hem }, index) => {
        const held = joints[joint];
        limb.set(0, -1, 0).applyQuaternion(held.getWorldQuaternion(turned));
        at.setFromMatrixPosition(held.matrixWorld).divideScalar(size).addScaledVector(limb, under);
        uniforms.hems.value[index]?.copy(hem.follow({ at, limb, gravity }, elapsed)).applyQuaternion(backToAvatar);
      });
      uniforms.swelling.value = SWELLING * (1 - gravity);
      uniforms.time.value = time;
    },
  };
}

export type LooseCloth = ReturnType<typeof createLooseCloth>;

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
    onBeforeCompile: (shader: WebGLProgramParametersWithUniforms) => {
      bendShader(shader, uniforms);
      Object.assign(shader, { vertexShader: shader.vertexShader.replace('#include <begin_vertex>', WITH_NORMALS) });
    },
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
