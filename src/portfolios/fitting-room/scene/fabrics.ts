import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  type MeshStandardMaterial,
  RepeatWrapping,
  Vector2,
} from 'three';
import type { Matter } from '../wardrobe';

// In points, for a tile of this width on the avatar.
const TILE = { points: 256, width: 0.4 };
const AROUND = 2 * Math.PI;
// Sharper, the threads of a garment far away would glitter.
const ANISOTROPY = 4;

/** Across a tile, from 0 to 1 both ways. Every wave is whole there, so that a tile goes on into the next. */
type Relief = (across: number, up: number) => number;

interface Fabric {
  relief: Relief;
  /** How deep it looks. */
  depth: number;
}

const wave = (turns: number) => Math.sin(AROUND * turns);

/** Lumps without any order, from waves that cross each other. */
function lumps(sizes: [number, number][]): Relief {
  return (across, up) =>
    sizes.reduce((sum, [x, y], index) => sum + wave(x * across + y * up + index * 0.382), 0) / sizes.length;
}

const CURLS = lumps([
  [5, 2],
  [-3, 6],
  [7, -5],
  [2, 9],
  [-8, 3],
  [11, 7],
  [-6, -10],
]);
const CREASES = lumps([
  [1, 2],
  [3, -1],
  [-2, 3],
  [4, 3],
]);

const FABRICS: Record<Matter, Fabric> = {
  // Columns of stitches, each a small V.
  jersey: {
    relief: (across, up) => wave(34 * across) * wave(34 * up + 0.5 * Math.abs(wave(17 * across))),
    depth: 0.16,
  },
  fleece: { relief: (across, up) => 5 * CURLS(across, up), depth: 1 },
  nylon: { relief: (across, up) => 3.2 * (1 - Math.abs(CREASES(across, up))) + 0.1 * wave(40 * up), depth: 0.45 },
  // The ribs of a twill, which lean.
  denim: {
    relief: (across, up) => 0.8 * wave(26 * across + 26 * up) + 0.3 * wave(52 * across) + 0.5 * CURLS(across, up),
    depth: 0.3,
  },
};

interface Cut {
  matter: Matter;
  /** What the picture of the garment covers of it, in the units of the avatar. */
  width: number;
  height: number;
}

/** What the clothes are woven in: a small relief that repeats, drawn once for each fabric. */
export function createFabrics() {
  const drawn = new Map<Matter, DataTexture>();
  const copies = new Set<DataTexture>();
  const reliefOf = (matter: Matter) => {
    const relief = drawn.get(matter) ?? draw(FABRICS[matter].relief);
    drawn.set(matter, relief);
    return relief;
  };

  return {
    weave: (stuff: MeshStandardMaterial, { matter, width, height }: Cut) => {
      if (stuff.normalMap) return;
      const relief = reliefOf(matter).clone();
      relief.repeat.set(width / TILE.width, height / TILE.width);
      copies.add(relief);
      relief.addEventListener('dispose', () => copies.delete(relief));
      Object.assign(stuff, { normalMap: relief, normalScale: new Vector2().setScalar(FABRICS[matter].depth) });
    },
    dispose: () => [...drawn.values(), ...copies].forEach((relief) => relief.dispose()),
  };
}

export type Fabrics = ReturnType<typeof createFabrics>;

/** The way that the surface faces at each point, as red, green and blue. */
function draw(relief: Relief): DataTexture {
  const { points } = TILE;
  const faces = new Uint8Array(points * points * 4);
  for (let index = 0; index < points * points; index += 1) {
    const across = (index % points) / points;
    const up = Math.floor(index / points) / points;
    const step = 1 / points;
    const x = relief(across - step, up) - relief(across + step, up);
    const y = relief(across, up - step) - relief(across, up + step);
    const length = Math.hypot(x, y, 1);
    faces.set(
      [x, y, 1, 1].map((part, at) => (at > 2 ? 255 : Math.round((part / length) * 127.5 + 127.5))),
      index * 4,
    );
  }
  const texture = new DataTexture(faces, points, points);
  Object.assign(texture, {
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    magFilter: LinearFilter,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true,
    anisotropy: ANISOTROPY,
    needsUpdate: true,
  });
  return texture;
}
