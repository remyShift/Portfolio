import {
  type BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  LatheGeometry,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';

/** How much a fabric swells or folds, all around and all along: 1 leaves it flat. */
type Relief = (angle: number, height: number) => number;

type Triple = [number, number, number];

interface Placing {
  at?: Triple;
  /** In radians. */
  turn?: Triple;
  scale?: Triple;
}

/** The arms, the legs. */
export const SIDES = ['left', 'right'] as const;
/** A chest is not as deep as it is wide. */
export const CHEST_DEPTH = 0.8;

const AROUND = 44;
const ALONG = 52;

/** Falls in soft folds, as a loose fabric does. `pitch` is how close the folds are. */
export function folds({ depth, pitch }: { depth: number; pitch: number }): Relief {
  return (angle, height) =>
    1 +
    depth *
      (Math.sin(angle * 2 + height * pitch * 2.1) * 0.5 + Math.sin(height * pitch * 3.7 + Math.cos(angle) * 2.2) * 0.7);
}

/** Swells between its seams, as a down jacket does. */
export function quilting({ depth, row }: { depth: number; row: number }): Relief {
  return (angle, height) => {
    const swelling = Math.sqrt(Math.abs(Math.sin((height / row) * Math.PI)));
    const creases = Math.sin(angle * 11 + Math.sin(height * 9) * 2) * (1 - swelling);
    return 1 - depth + depth * swelling + depth * 0.12 * creases;
  };
}

const flat: Relief = () => 1;

/** A piece of fabric around a limb or the chest: its radius at each height. */
export function sleeve(profile: [radius: number, height: number][], relief = flat): BufferGeometry {
  const curve = new CatmullRomCurve3(profile.map(([radius, height]) => new Vector3(radius, height, 0)));
  const outline = curve.getPoints(ALONG).map(({ x, y }) => new Vector2(Math.max(x, 0.001), y));
  // Why from the back: the seam shows in the light, and the avatar mostly faces the camera.
  const geometry = new LatheGeometry(outline, AROUND, Math.PI);
  const position = geometry.getAttribute('position');
  for (let index = 0; index < position.count; index++) {
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    const swelling = relief(Math.atan2(z, x), y);
    position.setXYZ(index, x * swelling, y, z * swelling);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function ball(size: Triple, at: Triple): BufferGeometry {
  return place(new SphereGeometry(1, 32, 22), { scale: size, at });
}

/** A lace, a zip, a finger. */
export function rod({ radius, length }: { radius: number; length: number }, placing: Placing): BufferGeometry {
  return place(new CapsuleGeometry(radius, length, 5, 12), placing);
}

/** Resizes, turns, then moves a shape. */
export function place<Shape extends BufferGeometry>(geometry: Shape, { at, turn, scale }: Placing): Shape {
  if (scale) geometry.scale(...scale);
  if (turn) geometry.rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]);
  if (at) geometry.translate(...at);
  return geometry;
}
