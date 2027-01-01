import {
  type BufferGeometry,
  Color,
  DoubleSide,
  type Material,
  Mesh,
  MeshStandardMaterial,
  Plane,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Scan } from '../scanner';
import { type Stop, STOPS } from '../stops';
import { type Outfit, outfitAt } from '../wardrobe';
import { beanie } from './garments/headwear';
import { hoodie } from './garments/hoodie';
import type { Piece } from './garments/piece';
import { puffer } from './garments/puffer';
import type { Hanger } from './hangModel';
import type { JointName, Skeleton } from './skeleton';

type Garment = Outfit[keyof Outfit];
type SewnCut = 'beanie' | 'puffer' | 'hoodie';

/** Sewn by the code until the model has them: they are those of the mock-up. */
const PATTERNS: Record<SewnCut, { cut: () => Piece[]; roughness: number }> = {
  beanie: { cut: beanie, roughness: 0.95 },
  puffer: { cut: puffer, roughness: 0.38 },
  hoodie: { cut: hoodie, roughness: 0.95 },
};
/** The parts of the model, by their names in `models/avatar`. */
const PARTS_OF_MODEL: Record<Exclude<Garment['cut'], SewnCut>, string> = {
  cap: 'Cap',
  tee: 'Tee',
  baggy: 'Trousers',
  sneakers: 'Sneakers',
};
const TRIM_COLOUR = '#f4f4f2';

const UP = new Vector3(0, 1, 0);
const DOWN = new Vector3(0, -1, 0);
// Beyond the reach of the avatar.
const FAR_AWAY = 100;

/** Every outfit of the visit, on the joints of one avatar. */
export function createWardrobeOnBody({ joints }: Skeleton, hanger: Hanger) {
  const patterns = createPatterns();
  const sew: Tailor['sew'] = (cut, fabric, trim) =>
    patterns.partsOf(cut).map(({ joint, stuff, shape }) => {
      const mesh = new Mesh(shape, stuff === 'trim' ? trim : fabric);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      joints[joint].add(mesh);
      return mesh;
    });
  const outfits = STOPS.map((stop) => createOutfitOnBody(stop, { sew, hang: hanger.hang }));

  return {
    /** Dresses the avatar as the scanner says, with its line at a height of the scene. */
    wear: (scan: Scan, height: number) => {
      for (const outfit of outfits) {
        if (outfit.stop === scan.worn) outfit.show(scan.phase === 'off' ? ALL : { normal: DOWN, constant: height });
        else if (scan.phase === 'scanning' && outfit.stop === scan.next) outfit.show({ normal: UP, constant: -height });
        else outfit.hide();
      }
    },
    dispose: () => {
      patterns.dispose();
      outfits.forEach((outfit) => outfit.dispose());
    },
  };
}

/** What can be seen of an outfit: the side of a plane. */
type Side = Pick<Plane, 'normal' | 'constant'>;

const ALL: Side = { normal: UP, constant: FAR_AWAY };

interface Part {
  joint: JointName;
  stuff: Piece['stuff'];
  shape: BufferGeometry;
}

/** The clothes that share a cut share its shapes: only their colour changes. */
function createPatterns() {
  const cutOut = new Map<SewnCut, Part[]>();
  return {
    partsOf: (cut: SewnCut) => {
      const parts = cutOut.get(cut) ?? assemble(PATTERNS[cut].cut());
      cutOut.set(cut, parts);
      return parts;
    },
    dispose: () => [...cutOut.values()].flat().forEach(({ shape }) => shape.dispose()),
  };
}

/** One shape for all that moves together in the same stuff: the fewer there are, the faster a phone draws them. */
function assemble(pieces: Piece[]): Part[] {
  // Why not Map.groupBy: Safari has it since 17.4 only.
  const seams = new Map<string, Piece[]>();
  for (const piece of pieces) {
    const seam = `${piece.joint} ${piece.stuff}`;
    seams.set(seam, [...(seams.get(seam) ?? []), piece]);
  }
  return [...seams.values()].flatMap((together) => {
    const [first] = together;
    const shapes = together.map(({ shape }) => shape);
    const merged = mergeGeometries(shapes);
    shapes.forEach((shape) => shape.dispose());
    return first ? [{ joint: first.joint, stuff: first.stuff, shape: merged }] : [];
  });
}

interface Tailor {
  sew: (cut: SewnCut, fabric: Material, trim: Material) => Mesh[];
  hang: Hanger['hang'];
}

function createOutfitOnBody(stop: Stop, { sew, hang }: Tailor) {
  // Why always one: a material that gains or loses a plane is compiled again, and the scroll would stop there.
  const plane = new Plane(UP.clone(), FAR_AWAY);
  const cutByLine = { side: DoubleSide, clippingPlanes: [plane], clipShadows: true };
  const trim = new MeshStandardMaterial({ color: TRIM_COLOUR, roughness: 0.6, ...cutByLine });

  const meshes = Object.values(outfitAt(stop)).flatMap(({ cut, color, isPrinted }: Garment) => {
    if (isSewn(cut)) {
      const { roughness } = PATTERNS[cut];
      return sew(cut, new MeshStandardMaterial({ color, roughness, ...cutByLine }), trim);
    }
    return hang(PARTS_OF_MODEL[cut], (stuff) =>
      // Why a copy: each outfit is cut by its own plane. Its pictures are shared.
      Object.assign(stuff.clone(), cutByLine, isPrinted ? {} : { map: null, color: new Color(color) }),
    );
  });

  return {
    stop,
    meshes,
    show: ({ normal, constant }: Side) => {
      plane.set(normal, constant);
      for (const mesh of meshes) mesh.visible = true;
    },
    hide: () => {
      for (const mesh of meshes) mesh.visible = false;
    },
    dispose: () =>
      new Set([trim, ...meshes.map(({ material }) => material as Material)]).forEach((material) => material.dispose()),
  };
}

function isSewn(cut: Garment['cut']): cut is SewnCut {
  return cut in PATTERNS;
}
